import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { CreateCheckinDto } from '../dto/create-checkin.dto';
import { CreateCheckinWithImageDto } from '../dto/create-checkin-with-image.dto';
import { UpdateCheckinDto } from '../dto/update-checkin.dto';
import { Checkin, Prisma } from '@prisma/client';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { BadgeTriggersService } from '../../badges/services/badge-triggers.service';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class CheckinsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly badgeTriggersService: BadgeTriggersService,
  ) {}

  async create(
    createCheckinDto: CreateCheckinDto,
    userId: number,
  ): Promise<Checkin> {
    const { challengeId, latitude, longitude, transportMode, notes, image } =
      createCheckinDto;

    // Get challenge details
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      include: { location: true },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    if (!challenge.isActive) {
      throw new BadRequestException('Challenge is not active');
    }

    // Check if user already completed this challenge
    const existingCheckin = await this.prisma.checkin.findFirst({
      where: {
        userId,
        challengeId,
      },
    });

    if (existingCheckin) {
      throw new BadRequestException(
        'You have already completed this challenge',
      );
    }

    // Validate geolocation if required
    let isVerified = false;
    if (challenge.isGeolocated && challenge.location) {
      if (!latitude || !longitude) {
        throw new BadRequestException(
          'Latitude and longitude are required for geolocated challenges',
        );
      }

      // Calculate distance between user location and challenge location
      const distance = this.calculateDistance(
        Number(challenge.location.latitude),
        Number(challenge.location.longitude),
        latitude,
        longitude,
      );

      const validationRadius = challenge.validationRadius || 100; // Default 100 meters
      isVerified = distance <= validationRadius;
    } else {
      // Non-geolocated challenges are auto-verified
      isVerified = true;
    }

    // Create checkin
    const checkin = await this.prisma.checkin.create({
      data: {
        userId,
        challengeId,
        locationId: challenge.locationId,
        latitude,
        longitude,
        transportMode,
        notes,
        image,
        xpEarned: challenge.xpReward,
        isVerified,
        verifiedAt: isVerified ? new Date() : null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        challenge: true,
        location: true,
      },
    });

    // Update user stats if verified
    if (isVerified) {
      await this.updateUserStats(userId, challenge.xpReward, transportMode);
      await this.updateChallengeStats(challengeId);

      // Check and assign badges automatically
      await this.badgeTriggersService.checkAndAssignBadges(userId);

      // Send notification
      await this.notificationsService.notifyChallengeCompleted(
        userId,
        challenge.title,
        challenge.xpReward,
      );
    }

    return checkin;
  }

  async createWithImage(
    createCheckinDto: CreateCheckinWithImageDto,
    userId: number,
  ): Promise<Checkin> {
    const {
      challengeId,
      latitude,
      longitude,
      transportMode,
      notes,
      image,
      isAutoApproved,
      approvalConfidence,
    } = createCheckinDto;

    // Get challenge details
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      include: { location: true },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    if (!challenge.isActive) {
      throw new BadRequestException('Challenge is not active');
    }

    // Check if user already completed this challenge
    const existingCheckin = await this.prisma.checkin.findFirst({
      where: {
        userId,
        challengeId,
      },
    });

    if (existingCheckin) {
      throw new BadRequestException(
        'You have already completed this challenge',
      );
    }

    // Validate geolocation if required
    let isGeoVerified = false;
    if (challenge.isGeolocated && challenge.location) {
      if (!latitude || !longitude) {
        throw new BadRequestException(
          'Latitude and longitude are required for geolocated challenges',
        );
      }

      // Calculate distance between user location and challenge location
      const distance = this.calculateDistance(
        Number(challenge.location.latitude),
        Number(challenge.location.longitude),
        latitude,
        longitude,
      );

      const validationRadius = challenge.validationRadius || 100; // Default 100 meters
      isGeoVerified = distance <= validationRadius;
    } else {
      // Non-geolocated challenges are geo-verified by default
      isGeoVerified = true;
    }

    // Final verification: both geo-verified AND (image auto-approved OR no image required)
    const isVerified =
      isGeoVerified &&
      (isAutoApproved === true || !image || approvalConfidence! >= 70);

    // Create checkin
    const checkin = await this.prisma.checkin.create({
      data: {
        userId,
        challengeId,
        locationId: challenge.locationId,
        latitude,
        longitude,
        transportMode,
        notes,
        image,
        xpEarned: challenge.xpReward,
        isVerified,
        verifiedAt: isVerified ? new Date() : null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        challenge: true,
        location: true,
      },
    });

    // Update user stats if verified
    if (isVerified) {
      await this.updateUserStats(userId, challenge.xpReward, transportMode);
      await this.updateChallengeStats(challengeId);

      // Check and assign badges automatically
      await this.badgeTriggersService.checkAndAssignBadges(userId);

      // Send notification
      await this.notificationsService.notifyChallengeCompleted(
        userId,
        challenge.title,
        challenge.xpReward,
      );
    } else if (!isVerified && image && approvalConfidence! < 70) {
      // Send notification that checkin needs manual approval
      await this.notificationsService.createNotification(
        userId,
        'checkin_pending',
        'Check-in Pending Approval',
        `Your check-in for "${challenge.title}" is pending manual approval.`,
        { checkinId: checkin.id, challengeId },
      );
    }

    return checkin;
  }

  async findAll(
    options: PaginationOptions = {},
    userId?: number,
    challengeId?: number,
  ): Promise<PaginatedResponseDto<Checkin>> {
    const where: Prisma.CheckinWhereInput = {
      isPublic: true,
    };

    if (userId) {
      where.userId = userId;
    }

    if (challengeId) {
      where.challengeId = challengeId;
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.checkin.findMany({
          where,
          skip,
          take,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            challenge: true,
            location: true,
            _count: {
              select: {
                comments: true,
                likes: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.checkin.count({ where });
      },
      options,
    );
  }

  async findOne(id: number): Promise<Checkin> {
    const checkin = await this.prisma.checkin.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        challenge: true,
        location: true,
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        likes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!checkin) {
      throw new NotFoundException('Checkin not found');
    }

    return checkin;
  }

  async update(
    id: number,
    updateCheckinDto: UpdateCheckinDto,
    userId: number,
  ): Promise<Checkin> {
    const checkin = await this.findOne(id);

    // Check if user is the owner
    if (checkin.userId !== userId) {
      throw new ForbiddenException('You can only update your own checkins');
    }

    return this.prisma.checkin.update({
      where: { id },
      data: updateCheckinDto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        challenge: true,
        location: true,
      },
    });
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const checkin = await this.findOne(id);

    // Check if user is the owner
    if (checkin.userId !== userId) {
      throw new ForbiddenException('You can only delete your own checkins');
    }

    await this.prisma.checkin.delete({
      where: { id },
    });

    return { message: 'Checkin deleted successfully' };
  }

  async getUserCheckins(userId: number, page: number = 1, limit: number = 10) {
    return this.findAll({ page, limit }, userId);
  }

  async getChallengeCheckins(
    challengeId: number,
    page: number = 1,
    limit: number = 10,
  ) {
    return this.findAll({ page, limit }, undefined, challengeId);
  }

  async validateLocation(
    challengeId: number,
    latitude: number,
    longitude: number,
  ): Promise<{
    isValid: boolean;
    distance: number;
    requiredRadius: number;
    challengeName: string;
    locationName?: string;
  }> {
    // Get challenge details
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      include: { location: true },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    // If challenge doesn't require geolocation, always valid
    if (!challenge.isGeolocated || !challenge.location) {
      return {
        isValid: true,
        distance: 0,
        requiredRadius: 0,
        challengeName: challenge.title,
        locationName: challenge.location?.name,
      };
    }

    // Calculate distance between user location and challenge location
    const distance = this.calculateDistance(
      Number(challenge.location.latitude),
      Number(challenge.location.longitude),
      latitude,
      longitude,
    );

    const validationRadius = challenge.validationRadius || 100; // Default 100 meters
    const isValid = distance <= validationRadius;

    return {
      isValid,
      distance: Math.round(distance), // Round to nearest meter
      requiredRadius: validationRadius,
      challengeName: challenge.title,
      locationName: challenge.location.name,
    };
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  private async updateUserStats(
    userId: number,
    xpEarned: number,
    transportMode?: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: { increment: xpEarned },
        totalCheckins: { increment: 1 },
        level: {
          // Simple level calculation: every 1000 XP = 1 level
          set:
            Math.floor(
              (
                await this.prisma.user.findUnique({
                  where: { id: userId },
                  select: { totalXp: true },
                })
              )?.totalXp || 0 / 1000,
            ) + 1,
        },
      },
    });

    // Update transport stats
    if (transportMode) {
      await this.prisma.userTransportStat.upsert({
        where: {
          userId_transport: {
            userId,
            transport: transportMode,
          },
        },
        update: {
          count: { increment: 1 },
        },
        create: {
          userId,
          transport: transportMode,
          count: 1,
        },
      });
    }
  }

  private async updateChallengeStats(challengeId: number): Promise<void> {
    await this.prisma.challenge.update({
      where: { id: challengeId },
      data: {
        completionCount: { increment: 1 },
      },
    });
  }

  private async checkAndAwardBadges(
    userId: number,
    challengeId: number,
  ): Promise<void> {
    // Get user's current stats
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userBadges: {
          include: {
            badge: true,
          },
        },
      },
    });

    // Check for milestone badges
    const milestoneBadges = await this.prisma.badge.findMany({
      where: {
        category: 'milestone',
        isActive: true,
      },
    });

    for (const badge of milestoneBadges) {
      const criteria = JSON.parse(badge.criteria);
      const hasBadge =
        user?.userBadges.some((ub) => ub.badgeId === badge.id) || false;

      if (!hasBadge) {
        let shouldAward = false;

        if (
          criteria.type === 'checkins' &&
          (user?.totalCheckins || 0) >= criteria.count
        ) {
          shouldAward = true;
        } else if (
          criteria.type === 'challenges' &&
          (user?.totalChallenges || 0) >= criteria.count
        ) {
          shouldAward = true;
        } else if (
          criteria.type === 'xp' &&
          (user?.totalXp || 0) >= criteria.count
        ) {
          shouldAward = true;
        }

        if (shouldAward) {
          await this.prisma.userBadge.create({
            data: {
              userId,
              badgeId: badge.id,
            },
          });

          // Create notification
          await this.notificationsService.notifyBadgeEarned(
            userId,
            badge.name,
            badge.id,
          );
        }
      }
    }
  }

  async verifyCheckin(id: number, isVerified: boolean, adminId: number) {
    // Verify that the user is an admin (you might want to add admin role check)
    const checkin = await this.prisma.checkin.findUnique({
      where: { id },
      include: {
        user: true,
        challenge: true,
      },
    });

    if (!checkin) {
      throw new NotFoundException('Checkin not found');
    }

    const updatedCheckin = await this.prisma.checkin.update({
      where: { id },
      data: {
        isVerified,
        verifiedAt: isVerified ? new Date() : null,
      },
      include: {
        user: true,
        challenge: true,
        location: true,
      },
    });

    // Create notification for the user
    if (isVerified) {
      await this.notificationsService.createNotification(
        checkin.userId,
        'checkin_verified',
        'Check-in Verified',
        `Your check-in for "${checkin.challenge.title}" has been verified!`,
      );
    }

    return updatedCheckin;
  }
}

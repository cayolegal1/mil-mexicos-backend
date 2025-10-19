import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';
import { Prisma } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getPhotosForModeration(
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    const where: Prisma.CheckinWhereInput = {
      isVerified: false,
      image: { not: null },
    };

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
                email: true,
                avatar: true,
              },
            },
            challenge: {
              select: {
                id: true,
                title: true,
                category: true,
              },
            },
            location: {
              select: {
                id: true,
                name: true,
                city: true,
                state: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc', // Oldest first for moderation queue
          },
        });
      },
      async () => {
        return this.prisma.checkin.count({ where });
      },
      options,
    );
  }

  async approvePhoto(checkinId: number, adminId: number): Promise<any> {
    const checkin = await this.prisma.checkin.findUnique({
      where: { id: checkinId },
      include: { user: true, challenge: true },
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    // Update check-in as verified
    const updatedCheckin = await this.prisma.checkin.update({
      where: { id: checkinId },
      data: {
        isVerified: true,
        verifiedAt: new Date(),
      },
    });

    // Log admin action
    await this.prisma.adminAction.create({
      data: {
        adminId,
        action: 'approve_photo',
        targetType: 'checkin',
        targetId: checkinId,
        details: JSON.stringify({
          checkinId,
          userId: checkin.userId,
          challengeId: checkin.challengeId,
        }),
      },
    });

    // Send notification to user
    await this.prisma.notification.create({
      data: {
        userId: checkin.userId,
        type: 'photo_approved',
        title: 'Photo Approved!',
        message: `Your photo for "${checkin.challenge?.title}" has been approved.`,
        data: JSON.stringify({ checkinId }),
      },
    });

    return updatedCheckin;
  }

  async rejectPhoto(
    checkinId: number,
    reason: string,
    adminId: number,
  ): Promise<any> {
    const checkin = await this.prisma.checkin.findUnique({
      where: { id: checkinId },
      include: { user: true, challenge: true },
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    // Log admin action
    await this.prisma.adminAction.create({
      data: {
        adminId,
        action: 'reject_photo',
        targetType: 'checkin',
        targetId: checkinId,
        details: JSON.stringify({
          checkinId,
          userId: checkin.userId,
          challengeId: checkin.challengeId,
          reason,
        }),
      },
    });

    // Send notification to user
    await this.prisma.notification.create({
      data: {
        userId: checkin.userId,
        type: 'photo_rejected',
        title: 'Photo Rejected',
        message: `Your photo for "${checkin.challenge?.title}" was rejected. Reason: ${reason}`,
        data: JSON.stringify({ checkinId, reason }),
      },
    });

    return { message: 'Photo rejected successfully' };
  }

  async getRadiusConfig(): Promise<any> {
    const locations = await this.prisma.location.findMany({
      select: {
        id: true,
        name: true,
        city: true,
        state: true,
        validationRadius: true,
      },
      where: {
        isActive: true,
      },
    });

    return {
      locations,
      defaultRadius: 100, // meters
    };
  }

  async updateLocationRadius(
    locationId: number,
    radius: number,
    adminId: number,
  ): Promise<any> {
    const location = await this.prisma.location.findUnique({
      where: { id: locationId },
    });

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    const updatedLocation = await this.prisma.location.update({
      where: { id: locationId },
      data: { validationRadius: radius },
    });

    // Log admin action
    await this.prisma.adminAction.create({
      data: {
        adminId,
        action: 'update_radius',
        targetType: 'location',
        targetId: locationId,
        details: JSON.stringify({
          locationId,
          oldRadius: location.validationRadius,
          newRadius: radius,
        }),
      },
    });

    return updatedLocation;
  }

  async getUsageAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const where: Prisma.CheckinWhereInput = {};

    if (startDate && endDate) {
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [
      totalCheckins,
      totalUsers,
      totalChallenges,
      checkinsByDay,
      topLocations,
      topChallenges,
    ] = await Promise.all([
      this.prisma.checkin.count({ where }),
      this.prisma.user.count(),
      this.prisma.challenge.count(),
      this.prisma.checkin.groupBy({
        by: ['createdAt'],
        where,
        _count: { id: true },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      this.prisma.checkin.groupBy({
        by: ['locationId'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
      this.prisma.checkin.groupBy({
        by: ['challengeId'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    return {
      summary: {
        totalCheckins,
        totalUsers,
        totalChallenges,
      },
      trends: {
        checkinsByDay,
      },
      topLocations,
      topChallenges,
    };
  }

  async getEngagementAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const where: Prisma.CheckinWhereInput = {};

    if (startDate && endDate) {
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [activeUsers, averageCheckinsPerUser, subscriptionStats, badgeStats] =
      await Promise.all([
        this.prisma.user.count({
          where: {
            checkins: {
              some: where,
            },
          },
        }),
        this.prisma.checkin.aggregate({
          where,
          _avg: { id: true },
        }),
        this.prisma.user.groupBy({
          by: ['subscriptionTier'],
          _count: { id: true },
        }),
        this.prisma.userBadge.groupBy({
          by: ['badgeId'],
          _count: { id: true },
          orderBy: { _count: { id: 'desc' } },
          take: 10,
        }),
      ]);

    return {
      engagement: {
        activeUsers,
        averageCheckinsPerUser: averageCheckinsPerUser._avg.id || 0,
      },
      subscriptionStats,
      badgeStats,
    };
  }

  async getUsers(
    options: PaginationOptions = {},
    search?: string,
  ): Promise<PaginatedResponseDto<any>> {
    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.user.findMany({
          where,
          skip,
          take,
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            totalXp: true,
            level: true,
            subscriptionTier: true,
            isActive: true,
            createdAt: true,
            lastLoginAt: true,
            _count: {
              select: {
                checkins: true,
                userBadges: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.user.count({ where });
      },
      options,
    );
  }

  async blockUser(
    userId: number,
    blocked: boolean,
    reason: string,
    adminId: number,
  ): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !blocked },
    });

    // Log admin action
    await this.prisma.adminAction.create({
      data: {
        adminId,
        action: blocked ? 'block_user' : 'unblock_user',
        targetType: 'user',
        targetId: userId,
        details: JSON.stringify({
          userId,
          blocked,
          reason,
        }),
      },
    });

    // Send notification to user
    await this.prisma.notification.create({
      data: {
        userId,
        type: blocked ? 'account_blocked' : 'account_unblocked',
        title: blocked ? 'Account Blocked' : 'Account Unblocked',
        message: blocked
          ? `Your account has been blocked. Reason: ${reason}`
          : 'Your account has been unblocked.',
        data: JSON.stringify({ reason }),
      },
    });

    return updatedUser;
  }

  async getChallenges(
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    const where: Prisma.ChallengeWhereInput = {};

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.challenge.findMany({
          where,
          skip,
          take,
          include: {
            createdBy: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            location: {
              select: {
                id: true,
                name: true,
                city: true,
                state: true,
              },
            },
            _count: {
              select: {
                checkins: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.challenge.count({ where });
      },
      options,
    );
  }

  async featureChallenge(
    challengeId: number,
    featured: boolean,
    adminId: number,
  ): Promise<any> {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    const updatedChallenge = await this.prisma.challenge.update({
      where: { id: challengeId },
      data: { isFeatured: featured },
    });

    // Log admin action
    await this.prisma.adminAction.create({
      data: {
        adminId,
        action: featured ? 'feature_challenge' : 'unfeature_challenge',
        targetType: 'challenge',
        targetId: challengeId,
        details: JSON.stringify({
          challengeId,
          featured,
        }),
      },
    });

    return updatedChallenge;
  }
}





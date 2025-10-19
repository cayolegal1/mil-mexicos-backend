import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { CreateBadgeDto } from '../dto/create-badge.dto';
import { UpdateBadgeDto } from '../dto/update-badge.dto';
import { Badge, Prisma } from '@prisma/client';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class BadgesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBadgeDto: CreateBadgeDto): Promise<Badge> {
    const badge = await this.prisma.badge.create({
      data: createBadgeDto,
      include: {
        challenge: true,
      },
    });

    return badge;
  }

  async findAll(
    options: PaginationOptions = {},
    category?: string,
  ): Promise<PaginatedResponseDto<Badge>> {
    const where: Prisma.BadgeWhereInput = {
      isActive: true,
    };

    if (category) {
      where.category = category;
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.badge.findMany({
          where,
          skip,
          take,
          include: {
            challenge: true,
            _count: {
              select: {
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
        return this.prisma.badge.count({ where });
      },
      options,
    );
  }

  async findOne(id: number): Promise<Badge> {
    const badge = await this.prisma.badge.findUnique({
      where: { id },
      include: {
        challenge: true,
        userBadges: {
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
            earnedAt: 'desc',
          },
          take: 10,
        },
        _count: {
          select: {
            userBadges: true,
          },
        },
      },
    });

    if (!badge) {
      throw new NotFoundException('Badge not found');
    }

    return badge;
  }

  async update(id: number, updateBadgeDto: UpdateBadgeDto): Promise<Badge> {
    const badge = await this.findOne(id);

    return this.prisma.badge.update({
      where: { id },
      data: updateBadgeDto,
      include: {
        challenge: true,
      },
    });
  }

  async remove(id: number): Promise<{ message: string }> {
    const badge = await this.findOne(id);

    await this.prisma.badge.update({
      where: { id },
      data: { isActive: false },
    });

    return { message: 'Badge deleted successfully' };
  }

  async getUserBadges(
    userId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    const where = { userId };

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.userBadge.findMany({
          where,
          skip,
          take,
          include: {
            badge: {
              include: {
                challenge: true,
              },
            },
            badgeRank: true,
            challengeBadgeRank: true,
            vehicleBadge: true,
            stateBadge: true,
            achievementBadge: true,
          },
          orderBy: {
            earnedAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.userBadge.count({ where });
      },
      options,
    );
  }

  async getCategories(): Promise<string[]> {
    const categories = await this.prisma.badge.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category'],
    });

    return categories.map((c) => c.category);
  }

  async getLeaderboard(
    badgeId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    const where = { badgeId };
    const limit = options.limit || 10;

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        const userBadges = await this.prisma.userBadge.findMany({
          where,
          skip,
          take,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
                totalXp: true,
                level: true,
              },
            },
          },
          orderBy: {
            earnedAt: 'asc', // First to earn the badge
          },
        });

        return userBadges.map((ub, index) => ({
          rank: skip + index + 1,
          user: ub.user,
          earnedAt: ub.earnedAt,
        }));
      },
      async () => {
        return this.prisma.userBadge.count({ where });
      },
      { ...options, limit },
    );
  }

  // New methods for normalized badge system
  async getBadgeRanks(): Promise<any[]> {
    return this.prisma.badgeRank.findMany({
      orderBy: { tier: 'asc' },
    });
  }

  async getChallengeBadgeRanks(): Promise<any[]> {
    return this.prisma.challengeBadgeRank.findMany({
      orderBy: { tier: 'asc' },
    });
  }

  async getVehicleBadges(): Promise<any[]> {
    return this.prisma.vehicleBadge.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async getStateBadges(): Promise<any[]> {
    return this.prisma.stateBadge.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async getAchievementBadges(): Promise<any[]> {
    return this.prisma.achievementBadge.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async getUserBadgeProgress(userId: number): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userBadges: {
          include: {
            badgeRank: true,
            challengeBadgeRank: true,
            vehicleBadge: true,
            stateBadge: true,
            achievementBadge: true,
          },
        },
        checkins: {
          select: {
            locationId: true,
            challengeId: true,
            transportMode: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate progress for different badge types
    const locationCount = new Set(user.checkins.map((c) => c.locationId)).size;
    const challengeCount = user.checkins.filter(
      (c) => c.challengeId !== null,
    ).length;

    const vehicleUsage = user.checkins.reduce(
      (acc, checkin) => {
        if (checkin.transportMode) {
          acc[checkin.transportMode] = (acc[checkin.transportMode] || 0) + 1;
        }
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        totalXp: user.totalXp,
        level: user.level,
      },
      progress: {
        locationsVisited: locationCount,
        challengesCompleted: challengeCount,
        vehicleUsage,
      },
      badges: user.userBadges,
    };
  }
}

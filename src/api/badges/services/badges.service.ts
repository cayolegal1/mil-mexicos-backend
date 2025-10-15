import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { CreateBadgeDto } from '../dto/create-badge.dto';
import { UpdateBadgeDto } from '../dto/update-badge.dto';
import { Badge, Prisma } from '@prisma/client';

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
    page: number = 1,
    limit: number = 10,
    category?: string,
  ): Promise<{ badges: Badge[]; total: number; totalPages: number }> {
    const skip = (page - 1) * limit;

    const where: Prisma.BadgeWhereInput = {
      isActive: true,
    };

    if (category) {
      where.category = category;
    }

    const [badges, total] = await Promise.all([
      this.prisma.badge.findMany({
        where,
        skip,
        take: limit,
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
      }),
      this.prisma.badge.count({ where }),
    ]);

    return {
      badges,
      total,
      totalPages: Math.ceil(total / limit),
    };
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

  async getUserBadges(userId: number): Promise<Badge[]> {
    const userBadges = await this.prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: {
          include: {
            challenge: true,
          },
        },
      },
      orderBy: {
        earnedAt: 'desc',
      },
    });

    return userBadges.map((ub) => ub.badge);
  }

  async getCategories(): Promise<string[]> {
    const categories = await this.prisma.badge.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category'],
    });

    return categories.map((c) => c.category);
  }

  async getLeaderboard(badgeId: number, limit: number = 10): Promise<any[]> {
    const userBadges = await this.prisma.userBadge.findMany({
      where: { badgeId },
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
      take: limit,
    });

    return userBadges.map((ub, index) => ({
      rank: index + 1,
      user: ub.user,
      earnedAt: ub.earnedAt,
    }));
  }
}

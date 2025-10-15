import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { CreateChallengeDto } from '../dto/create-challenge.dto';
import { UpdateChallengeDto } from '../dto/update-challenge.dto';
import { Challenge, Prisma } from '@prisma/client';

@Injectable()
export class ChallengesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createChallengeDto: CreateChallengeDto,
    userId: number,
  ): Promise<Challenge> {
    const challenge = await this.prisma.challenge.create({
      data: {
        ...createChallengeDto,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        location: true,
        badges: true,
      },
    });

    return challenge;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    category?: string,
    isGeolocated?: boolean,
    subscriptionTier: string = 'free',
  ): Promise<{ challenges: Challenge[]; total: number; totalPages: number }> {
    const skip = (page - 1) * limit;

    const where: Prisma.ChallengeWhereInput = {
      isActive: true,
      OR: [
        { access: 'public' },
        subscriptionTier === 'tier1'
          ? { access: { in: ['public', 'tier1'] } }
          : {},
        subscriptionTier === 'tier2'
          ? { access: { in: ['public', 'tier1', 'tier2'] } }
          : {},
      ],
    };

    if (category) {
      where.category = category;
    }

    if (isGeolocated !== undefined) {
      where.isGeolocated = isGeolocated;
    }

    const [challenges, total] = await Promise.all([
      this.prisma.challenge.findMany({
        where,
        skip,
        take: limit,
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          location: true,
          badges: true,
          _count: {
            select: {
              checkins: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.challenge.count({ where }),
    ]);

    return {
      challenges,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Challenge> {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        location: true,
        badges: true,
        checkins: {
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
          take: 10,
        },
        _count: {
          select: {
            checkins: true,
          },
        },
      },
    });

    if (!challenge) {
      throw new NotFoundException('Challenge not found');
    }

    return challenge;
  }

  async update(
    id: number,
    updateChallengeDto: UpdateChallengeDto,
    userId: number,
  ): Promise<Challenge> {
    const challenge = await this.findOne(id);

    // Check if user is the creator or admin
    if (challenge.createdById !== userId) {
      throw new ForbiddenException('You can only update your own challenges');
    }

    return this.prisma.challenge.update({
      where: { id },
      data: updateChallengeDto,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        location: true,
        badges: true,
      },
    });
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const challenge = await this.findOne(id);

    // Check if user is the creator or admin
    if (challenge.createdById !== userId) {
      throw new ForbiddenException('You can only delete your own challenges');
    }

    await this.prisma.challenge.update({
      where: { id },
      data: { isActive: false },
    });

    return { message: 'Challenge deleted successfully' };
  }

  async getCategories(): Promise<string[]> {
    const categories = await this.prisma.challenge.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category'],
    });

    return categories.map((c) => c.category);
  }

  async getSubcategories(category: string): Promise<string[]> {
    const subcategories = await this.prisma.challenge.findMany({
      where: {
        isActive: true,
        category,
        subcategory: { not: null },
      },
      select: { subcategory: true },
      distinct: ['subcategory'],
    });

    return subcategories
      .map((c) => c.subcategory)
      .filter((sub): sub is string => sub !== null);
  }
}

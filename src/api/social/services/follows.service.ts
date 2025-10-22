import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { Follow, Prisma } from '@prisma/client';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class FollowsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async followUser(followerId: number, followingId: number): Promise<Follow> {
    // Validation: Cannot follow yourself
    if (followerId === followingId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    // Check if following user exists
    const followingUser = await this.prisma.user.findUnique({
      where: { id: followingId },
      select: { id: true, name: true, isActive: true },
    });

    if (!followingUser) {
      throw new NotFoundException('User not found');
    }

    if (!followingUser.isActive) {
      throw new BadRequestException('Cannot follow inactive user');
    }

    // Check if already following
    const existingFollow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    if (existingFollow) {
      throw new ConflictException('You are already following this user');
    }

    // Get follower info
    const follower = await this.prisma.user.findUnique({
      where: { id: followerId },
      select: { id: true, name: true },
    });

    if (!follower) {
      throw new NotFoundException('Follower user not found');
    }

    // Create follow relationship
    const follow = await this.prisma.follow.create({
      data: {
        followerId,
        followingId,
      },
      include: {
        follower: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        following: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Send notification to the user being followed (with follower's name)
    await this.notificationsService.notifyNewFollower(
      followingId,
      follower.name,
    );

    return follow;
  }

  async unfollowUser(
    followerId: number,
    followingId: number,
  ): Promise<{ message: string }> {
    // Check if follow relationship exists
    const follow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    if (!follow) {
      throw new NotFoundException('You are not following this user');
    }

    // Delete follow relationship
    await this.prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    return { message: 'Successfully unfollowed user' };
  }

  async getFollowers(
    userId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.follow.findMany({
          where: { followingId: userId },
          skip,
          take,
          include: {
            follower: {
              select: {
                id: true,
                name: true,
                avatar: true,
                bio: true,
                location: true,
                totalXp: true,
                level: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.follow.count({
          where: { followingId: userId },
        });
      },
      options,
    );
  }

  async getFollowing(
    userId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.follow.findMany({
          where: { followerId: userId },
          skip,
          take,
          include: {
            following: {
              select: {
                id: true,
                name: true,
                avatar: true,
                bio: true,
                location: true,
                totalXp: true,
                level: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.follow.count({
          where: { followerId: userId },
        });
      },
      options,
    );
  }

  async isFollowing(
    followerId: number,
    followingId: number,
  ): Promise<{ isFollowing: boolean }> {
    const follow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    return { isFollowing: !!follow };
  }

  async getFollowStats(userId: number): Promise<{
    followersCount: number;
    followingCount: number;
  }> {
    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [followersCount, followingCount] = await Promise.all([
      this.prisma.follow.count({
        where: { followingId: userId },
      }),
      this.prisma.follow.count({
        where: { followerId: userId },
      }),
    ]);

    return {
      followersCount,
      followingCount,
    };
  }
}

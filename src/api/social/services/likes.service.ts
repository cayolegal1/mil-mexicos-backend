import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { Like, Prisma } from '@prisma/client';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class LikesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async likeCheckin(userId: number, checkinId: number): Promise<Like> {
    // Check if checkin exists and is public
    const checkin = await this.prisma.checkin.findUnique({
      where: { id: checkinId },
      select: {
        id: true,
        userId: true,
        isPublic: true,
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    if (!checkin.isPublic) {
      throw new ForbiddenException('Cannot like private check-ins');
    }

    // Check if already liked
    const existingLike = await this.prisma.like.findUnique({
      where: {
        userId_checkinId: {
          userId,
          checkinId,
        },
      },
    });

    if (existingLike) {
      throw new ConflictException('You already liked this check-in');
    }

    // Get liker info
    const liker = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true },
    });

    if (!liker) {
      throw new NotFoundException('User not found');
    }

    // Create like
    const like = await this.prisma.like.create({
      data: {
        userId,
        checkinId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Send notification to checkin owner (if not liking own checkin)
    if (checkin.userId !== userId) {
      await this.notificationsService.createNotification(
        checkin.userId,
        'new_like',
        'New Like',
        `${liker.name} liked your check-in`,
        {
          likeId: like.id,
          checkinId,
          likerName: liker.name,
          likerId: userId,
        },
      );
    }

    return like;
  }

  async unlikeCheckin(
    userId: number,
    checkinId: number,
  ): Promise<{ message: string }> {
    // Check if like exists
    const like = await this.prisma.like.findUnique({
      where: {
        userId_checkinId: {
          userId,
          checkinId,
        },
      },
    });

    if (!like) {
      throw new NotFoundException('You have not liked this check-in');
    }

    // Delete like
    await this.prisma.like.delete({
      where: {
        userId_checkinId: {
          userId,
          checkinId,
        },
      },
    });

    return { message: 'Successfully unliked check-in' };
  }

  async getCheckinLikes(
    checkinId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<any>> {
    // Check if checkin exists
    const checkin = await this.prisma.checkin.findUnique({
      where: { id: checkinId },
      select: { id: true, isPublic: true },
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.like.findMany({
          where: { checkinId },
          skip,
          take,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
                location: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.like.count({
          where: { checkinId },
        });
      },
      options,
    );
  }

  async hasUserLiked(
    userId: number,
    checkinId: number,
  ): Promise<{ hasLiked: boolean }> {
    const like = await this.prisma.like.findUnique({
      where: {
        userId_checkinId: {
          userId,
          checkinId,
        },
      },
    });

    return { hasLiked: !!like };
  }

  async getLikesCount(checkinId: number): Promise<{ count: number }> {
    // Check if checkin exists
    const checkin = await this.prisma.checkin.findUnique({
      where: { id: checkinId },
      select: { id: true },
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    const count = await this.prisma.like.count({
      where: { checkinId },
    });

    return { count };
  }
}

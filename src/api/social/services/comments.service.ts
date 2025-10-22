import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { Comment, Prisma } from '@prisma/client';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { UpdateCommentDto } from '../dto/update-comment.dto';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async createComment(
    userId: number,
    checkinId: number,
    createCommentDto: CreateCommentDto,
  ): Promise<Comment> {
    const { content } = createCommentDto;

    // Validate content
    if (!content || content.trim().length === 0) {
      throw new BadRequestException('Comment content cannot be empty');
    }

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
      throw new ForbiddenException('Cannot comment on private check-ins');
    }

    // Get commenter info
    const commenter = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true },
    });

    if (!commenter) {
      throw new NotFoundException('User not found');
    }

    // Create comment
    const comment = await this.prisma.comment.create({
      data: {
        userId,
        checkinId,
        content: content.trim(),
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

    // Send notification to checkin owner (if not commenting on own checkin)
    if (checkin.userId !== userId) {
      await this.notificationsService.createNotification(
        checkin.userId,
        'new_comment',
        'New Comment',
        `${commenter.name} commented on your check-in`,
        {
          commentId: comment.id,
          checkinId,
          commenterName: commenter.name,
          commenterId: userId,
        },
      );
    }

    return comment;
  }

  async getCheckinComments(
    checkinId: number,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<Comment>> {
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
        return this.prisma.comment.findMany({
          where: { checkinId },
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
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.comment.count({
          where: { checkinId },
        });
      },
      options,
    );
  }

  async updateComment(
    commentId: number,
    userId: number,
    updateCommentDto: UpdateCommentDto,
  ): Promise<Comment> {
    const { content } = updateCommentDto;

    // Validate content if provided
    if (content !== undefined) {
      if (!content || content.trim().length === 0) {
        throw new BadRequestException('Comment content cannot be empty');
      }
    }

    // Check if comment exists and user is owner
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    // Update comment
    return this.prisma.comment.update({
      where: { id: commentId },
      data: {
        content: content?.trim(),
        updatedAt: new Date(),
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
  }

  async deleteComment(
    commentId: number,
    userId: number,
    isAdmin: boolean = false,
  ): Promise<{ message: string }> {
    // Check if comment exists
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        checkin: {
          select: { userId: true },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check permissions: user is owner, admin, or checkin owner
    const isOwner = comment.userId === userId;
    const isCheckinOwner = comment.checkin.userId === userId;

    if (!isOwner && !isAdmin && !isCheckinOwner) {
      throw new ForbiddenException(
        'You can only delete your own comments or comments on your check-ins',
      );
    }

    // Delete comment
    await this.prisma.comment.delete({
      where: { id: commentId },
    });

    return { message: 'Comment deleted successfully' };
  }

  async getCommentById(commentId: number): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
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

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { EmailService } from '../../../core/services/email.service';
import { Notification, Prisma } from '@prisma/client';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async createNotification(
    userId: number,
    type: string,
    title: string,
    message: string,
    data?: any,
  ): Promise<Notification> {
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: data ? JSON.stringify(data) : null,
      },
    });

    // Send email notification for important events
    await this.sendEmailNotification(userId, type, title, message, data);

    return notification;
  }

  async getUserNotifications(
    userId: number,
    options: PaginationOptions = {},
    unreadOnly: boolean = false,
  ): Promise<PaginatedResponseDto<Notification>> {
    const where: Prisma.NotificationWhereInput = {
      userId,
    };

    if (unreadOnly) {
      where.isRead = false;
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.notification.findMany({
          where,
          skip,
          take,
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.notification.count({ where });
      },
      options,
    );
  }

  async markAsRead(
    notificationId: number,
    userId: number,
  ): Promise<Notification> {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: number): Promise<{ message: string }> {
    await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return { message: 'All notifications marked as read' };
  }

  async getUnreadCount(userId: number): Promise<{ count: number }> {
    const count = await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return { count };
  }

  async deleteNotification(
    notificationId: number,
    userId: number,
  ): Promise<{ message: string }> {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });

    return { message: 'Notification deleted successfully' };
  }

  private async sendEmailNotification(
    userId: number,
    type: string,
    title: string,
    message: string,
    data?: any,
  ): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });

      if (!user) {
        return;
      }

      let emailSent = false;

      switch (type) {
        case 'badge_earned':
          if (data?.badgeName) {
            emailSent = await this.emailService.sendBadgeEarnedEmail(
              user.email,
              user.name,
              data.badgeName,
            );
          }
          break;

        case 'challenge_completed':
          if (data?.challengeName && data?.xpEarned) {
            emailSent = await this.emailService.sendChallengeCompletedEmail(
              user.email,
              user.name,
              data.challengeName,
              data.xpEarned,
            );
          }
          break;

        case 'new_follower':
          if (data?.followerName) {
            emailSent = await this.emailService.sendNewFollowerEmail(
              user.email,
              user.name,
              data.followerName,
            );
          }
          break;

        case 'welcome':
          emailSent = await this.emailService.sendWelcomeEmail(
            user.email,
            user.name,
          );
          break;

        default:
          // For other notification types, we might not send emails
          break;
      }

      if (emailSent) {
        console.log(`Email notification sent to ${user.email} for ${type}`);
      }
    } catch (error) {
      console.error('Error sending email notification:', error);
    }
  }

  // Helper methods for creating specific notification types
  async notifyBadgeEarned(
    userId: number,
    badgeName: string,
    badgeId: number,
  ): Promise<void> {
    await this.createNotification(
      userId,
      'badge_earned',
      'Badge Earned!',
      `You earned the "${badgeName}" badge!`,
      { badgeName, badgeId },
    );
  }

  async notifyChallengeCompleted(
    userId: number,
    challengeName: string,
    xpEarned: number,
  ): Promise<void> {
    await this.createNotification(
      userId,
      'challenge_completed',
      'Challenge Completed!',
      `You completed "${challengeName}" and earned ${xpEarned} XP!`,
      { challengeName, xpEarned },
    );
  }

  async notifyNewFollower(userId: number, followerName: string): Promise<void> {
    await this.createNotification(
      userId,
      'new_follower',
      'New Follower',
      `${followerName} started following you!`,
      { followerName },
    );
  }

  async notifyWelcome(userId: number): Promise<void> {
    await this.createNotification(
      userId,
      'welcome',
      'Welcome to Mil México!',
      'Welcome to Mil México! Start exploring and completing challenges.',
      {},
    );
  }
}

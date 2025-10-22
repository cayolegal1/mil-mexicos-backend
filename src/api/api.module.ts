import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChallengesModule } from './challenges/challenges.module';
import { CheckinsModule } from './checkins/checkins.module';
import { BadgesModule } from './badges/badges.module';
import { NotificationsModule } from './notifications/notifications.module';
import { UploadModule } from './upload/upload.module';
import { LocationsModule } from './locations/locations.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { AdminModule } from './admin/admin.module';
import { MailModule } from './mail/mail.module';
import { SocialModule } from './social/social.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    ChallengesModule,
    CheckinsModule,
    BadgesModule,
    NotificationsModule,
    UploadModule,
    LocationsModule,
    SubscriptionsModule,
    AdminModule,
    MailModule,
    SocialModule,
  ],
})
export class ApiModule {}

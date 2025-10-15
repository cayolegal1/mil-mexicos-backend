import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChallengesModule } from './challenges/challenges.module';
import { CheckinsModule } from './checkins/checkins.module';
import { BadgesModule } from './badges/badges.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    ChallengesModule,
    CheckinsModule,
    BadgesModule,
    NotificationsModule,
  ],
})
export class ApiModule {}

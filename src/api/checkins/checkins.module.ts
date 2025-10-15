import { Module } from '@nestjs/common';
import { CheckinsController } from './controllers/checkins.controller';
import { CheckinsService } from './services/checkins.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [CheckinsController],
  providers: [CheckinsService],
  exports: [CheckinsService],
})
export class CheckinsModule {}

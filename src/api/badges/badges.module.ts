import { Module } from '@nestjs/common';
import { BadgesController } from './controllers/badges.controller';
import { BadgesService } from './services/badges.service';
import { BadgeTriggersService } from './services/badge-triggers.service';
import { PrismaService } from '../../core/database/prisma.service';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [MailModule],
  controllers: [BadgesController],
  providers: [BadgesService, BadgeTriggersService, PrismaService],
  exports: [BadgesService, BadgeTriggersService],
})
export class BadgesModule {}

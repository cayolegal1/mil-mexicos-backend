import { Module } from '@nestjs/common';
import { AdminService } from './services/admin.service';
import { AdminController } from './controllers/admin.controller';
import { AdminGuard } from './guards/admin.guard';
import { PrismaService } from '../../core/database/prisma.service';

@Module({
  controllers: [AdminController],
  providers: [AdminService, AdminGuard, PrismaService],
  exports: [AdminService, AdminGuard],
})
export class AdminModule {}




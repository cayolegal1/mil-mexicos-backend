import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoreConfigModule } from './core/config/config.module';
import { DatabaseModule } from './core/database/database.module';
import { ApiModule } from './api/api.module';
import { HealthModule } from './module/health/health.module';

@Module({
  imports: [CoreConfigModule, DatabaseModule, ApiModule, HealthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

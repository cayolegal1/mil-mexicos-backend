import { Module } from '@nestjs/common';
import { FollowsController } from './controllers/follows.controller';
import {
  CommentsController,
  CommentActionsController,
} from './controllers/comments.controller';
import { LikesController } from './controllers/likes.controller';
import { FollowsService } from './services/follows.service';
import { CommentsService } from './services/comments.service';
import { LikesService } from './services/likes.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [
    FollowsController,
    CommentsController,
    CommentActionsController,
    LikesController,
  ],
  providers: [FollowsService, CommentsService, LikesService],
  exports: [FollowsService, CommentsService, LikesService],
})
export class SocialModule {}

import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { LikesService } from '../services/likes.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import type { User } from '@prisma/client';

@ApiTags('Social - Likes')
@Controller('checkins')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post(':id/like')
  @ApiOperation({ summary: 'Like a check-in' })
  @ApiParam({ name: 'id', description: 'Check-in ID' })
  @ApiResponse({
    status: 201,
    description: 'Successfully liked check-in',
  })
  @ApiResponse({ status: 403, description: 'Cannot like private check-ins' })
  @ApiResponse({ status: 404, description: 'Check-in not found' })
  @ApiResponse({ status: 409, description: 'Already liked this check-in' })
  async likeCheckin(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.likesService.likeCheckin(user.id, id);
  }

  @Delete(':id/unlike')
  @ApiOperation({ summary: 'Unlike a check-in' })
  @ApiParam({ name: 'id', description: 'Check-in ID' })
  @ApiResponse({
    status: 200,
    description: 'Successfully unliked check-in',
  })
  @ApiResponse({ status: 404, description: 'Like not found' })
  async unlikeCheckin(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.likesService.unlikeCheckin(user.id, id);
  }

  @Get(':id/likes')
  @ApiOperation({ summary: 'Get users who liked a check-in' })
  @ApiParam({ name: 'id', description: 'Check-in ID' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
  })
  @ApiResponse({
    status: 200,
    description: 'Likes retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Check-in not found' })
  async getCheckinLikes(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.likesService.getCheckinLikes(id, { page, limit });
  }

  @Get(':id/has-liked')
  @ApiOperation({ summary: 'Check if current user has liked a check-in' })
  @ApiParam({ name: 'id', description: 'Check-in ID' })
  @ApiResponse({
    status: 200,
    description: 'Like status retrieved',
    schema: {
      properties: {
        hasLiked: { type: 'boolean' },
      },
    },
  })
  async hasUserLiked(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.likesService.hasUserLiked(user.id, id);
  }

  @Get(':id/likes-count')
  @ApiOperation({ summary: 'Get total likes count for a check-in' })
  @ApiParam({ name: 'id', description: 'Check-in ID' })
  @ApiResponse({
    status: 200,
    description: 'Likes count retrieved',
    schema: {
      properties: {
        count: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Check-in not found' })
  async getLikesCount(@Param('id', ParseIntPipe) id: number) {
    return this.likesService.getLikesCount(id);
  }
}

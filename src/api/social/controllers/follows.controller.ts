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
import { FollowsService } from '../services/follows.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import type { User } from '@prisma/client';

@ApiTags('Social - Follows')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':id/follow')
  @ApiOperation({ summary: 'Follow a user' })
  @ApiParam({ name: 'id', description: 'User ID to follow' })
  @ApiResponse({
    status: 201,
    description: 'Successfully followed user',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Cannot follow yourself' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Already following this user' })
  async followUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.followsService.followUser(user.id, id);
  }

  @Delete(':id/unfollow')
  @ApiOperation({ summary: 'Unfollow a user' })
  @ApiParam({ name: 'id', description: 'User ID to unfollow' })
  @ApiResponse({
    status: 200,
    description: 'Successfully unfollowed user',
  })
  @ApiResponse({ status: 404, description: 'Not following this user' })
  async unfollowUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.followsService.unfollowUser(user.id, id);
  }

  @Get(':id/followers')
  @ApiOperation({ summary: 'Get user followers' })
  @ApiParam({ name: 'id', description: 'User ID' })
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
    description: 'Followers retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getFollowers(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.followsService.getFollowers(id, { page, limit });
  }

  @Get(':id/following')
  @ApiOperation({ summary: 'Get users that this user is following' })
  @ApiParam({ name: 'id', description: 'User ID' })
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
    description: 'Following list retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getFollowing(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.followsService.getFollowing(id, { page, limit });
  }

  @Get(':id/is-following')
  @ApiOperation({ summary: 'Check if current user is following another user' })
  @ApiParam({ name: 'id', description: 'User ID to check' })
  @ApiResponse({
    status: 200,
    description: 'Follow status retrieved',
    schema: {
      properties: {
        isFollowing: { type: 'boolean' },
      },
    },
  })
  async isFollowing(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ) {
    return this.followsService.isFollowing(user.id, id);
  }

  @Get(':id/follow-stats')
  @ApiOperation({ summary: 'Get user follow statistics' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'Follow stats retrieved successfully',
    schema: {
      properties: {
        followersCount: { type: 'number' },
        followingCount: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getFollowStats(@Param('id', ParseIntPipe) id: number) {
    return this.followsService.getFollowStats(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AdminService } from '../services/admin.service';
import { AdminGuard } from '../guards/admin.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(AdminGuard)
@ApiBearerAuth()
@ApiCookieAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('moderate-photos')
  @ApiOperation({ summary: 'Get photos pending moderation' })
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
    description: 'Photos retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getPhotosForModeration(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.adminService.getPhotosForModeration({ page, limit });
  }

  @Post('moderate-photos/:checkinId/approve')
  @ApiOperation({ summary: 'Approve a check-in photo' })
  @ApiResponse({
    status: 200,
    description: 'Photo approved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Check-in not found' })
  async approvePhoto(
    @Param('checkinId', ParseIntPipe) checkinId: number,
    @CurrentUser() admin: User,
  ) {
    return this.adminService.approvePhoto(checkinId, admin.id);
  }

  @Post('moderate-photos/:checkinId/reject')
  @ApiOperation({ summary: 'Reject a check-in photo' })
  @ApiResponse({
    status: 200,
    description: 'Photo rejected successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Check-in not found' })
  async rejectPhoto(
    @Param('checkinId', ParseIntPipe) checkinId: number,
    @Body() body: { reason: string },
    @CurrentUser() admin: User,
  ) {
    return this.adminService.rejectPhoto(checkinId, body.reason, admin.id);
  }

  @Get('config-radius')
  @ApiOperation({ summary: 'Get radius configuration for locations' })
  @ApiResponse({
    status: 200,
    description: 'Radius configuration retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getRadiusConfig() {
    return this.adminService.getRadiusConfig();
  }

  @Patch('config-radius/:locationId')
  @ApiOperation({ summary: 'Update radius for a specific location' })
  @ApiResponse({
    status: 200,
    description: 'Radius updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Location not found' })
  async updateRadius(
    @Param('locationId', ParseIntPipe) locationId: number,
    @Body() body: { radius: number },
    @CurrentUser() admin: User,
  ) {
    return this.adminService.updateLocationRadius(
      locationId,
      body.radius,
      admin.id,
    );
  }

  @Get('analytics/usage')
  @ApiOperation({ summary: 'Get usage analytics' })
  @ApiResponse({
    status: 200,
    description: 'Usage analytics retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getUsageAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getUsageAnalytics(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('analytics/engagement')
  @ApiOperation({ summary: 'Get engagement analytics' })
  @ApiResponse({
    status: 200,
    description: 'Engagement analytics retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getEngagementAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getEngagementAnalytics(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users (admin only)' })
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
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by name or email',
  })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers({ page, limit }, search);
  }

  @Patch('users/:userId/block')
  @ApiOperation({ summary: 'Block/unblock a user' })
  @ApiResponse({
    status: 200,
    description: 'User status updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async blockUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() body: { blocked: boolean; reason?: string },
    @CurrentUser() admin: User,
  ) {
    return this.adminService.blockUser(
      userId,
      body.blocked,
      body.reason || '',
      admin.id,
    );
  }

  @Get('challenges')
  @ApiOperation({ summary: 'Get all challenges for admin management' })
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
    description: 'Challenges retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getChallenges(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.adminService.getChallenges({ page, limit });
  }

  @Patch('challenges/:challengeId/feature')
  @ApiOperation({ summary: 'Feature/unfeature a challenge' })
  @ApiResponse({
    status: 200,
    description: 'Challenge featured status updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  @ApiResponse({ status: 404, description: 'Challenge not found' })
  async featureChallenge(
    @Param('challengeId', ParseIntPipe) challengeId: number,
    @Body() body: { featured: boolean },
    @CurrentUser() admin: User,
  ) {
    return this.adminService.featureChallenge(
      challengeId,
      body.featured,
      admin.id,
    );
  }
}

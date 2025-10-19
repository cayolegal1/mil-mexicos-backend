import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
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
} from '@nestjs/swagger';
import { BadgesService } from '../services/badges.service';
import { CreateBadgeDto } from '../dto/create-badge.dto';
import { UpdateBadgeDto } from '../dto/update-badge.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import type { User } from '@prisma/client';

@ApiTags('Badges')
@Controller('badges')
export class BadgesController {
  constructor(private readonly badgesService: BadgesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create a new badge' })
  @ApiResponse({
    status: 201,
    description: 'Badge created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createBadgeDto: CreateBadgeDto) {
    return this.badgesService.create(createBadgeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all badges' })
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
    name: 'category',
    required: false,
    type: String,
    description: 'Filter by category',
  })
  @ApiResponse({
    status: 200,
    description: 'Badges retrieved successfully',
    type: PaginatedResponseDto,
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
  ) {
    return this.badgesService.findAll({ page, limit }, category);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all badge categories' })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
  })
  getCategories() {
    return this.badgesService.getCategories();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get badges by user ID' })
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
    description: 'User badges retrieved successfully',
    type: PaginatedResponseDto,
  })
  getUserBadges(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.badgesService.getUserBadges(userId, { page, limit });
  }

  @Get('my-badges')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user badges' })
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
    description: 'User badges retrieved successfully',
    type: PaginatedResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getMyBadges(
    @CurrentUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.badgesService.getUserBadges(user.id, { page, limit });
  }

  @Get('my-progress')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user badge progress' })
  @ApiResponse({
    status: 200,
    description: 'User badge progress retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getMyProgress(@CurrentUser() user: User) {
    return this.badgesService.getUserBadgeProgress(user.id);
  }

  @Get('ranks/location')
  @ApiOperation({ summary: 'Get location badge ranks' })
  @ApiResponse({
    status: 200,
    description: 'Location badge ranks retrieved successfully',
  })
  getLocationBadgeRanks() {
    return this.badgesService.getBadgeRanks();
  }

  @Get('ranks/challenge')
  @ApiOperation({ summary: 'Get challenge badge ranks' })
  @ApiResponse({
    status: 200,
    description: 'Challenge badge ranks retrieved successfully',
  })
  getChallengeBadgeRanks() {
    return this.badgesService.getChallengeBadgeRanks();
  }

  @Get('vehicles')
  @ApiOperation({ summary: 'Get vehicle badges' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle badges retrieved successfully',
  })
  getVehicleBadges() {
    return this.badgesService.getVehicleBadges();
  }

  @Get('states')
  @ApiOperation({ summary: 'Get state badges' })
  @ApiResponse({
    status: 200,
    description: 'State badges retrieved successfully',
  })
  getStateBadges() {
    return this.badgesService.getStateBadges();
  }

  @Get('achievements')
  @ApiOperation({ summary: 'Get achievement badges' })
  @ApiResponse({
    status: 200,
    description: 'Achievement badges retrieved successfully',
  })
  getAchievementBadges() {
    return this.badgesService.getAchievementBadges();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a badge by ID' })
  @ApiResponse({
    status: 200,
    description: 'Badge retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Badge not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.badgesService.findOne(id);
  }

  @Get(':id/leaderboard')
  @ApiOperation({ summary: 'Get badge leaderboard' })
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
    description: 'Badge leaderboard retrieved successfully',
    type: PaginatedResponseDto,
  })
  getLeaderboard(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.badgesService.getLeaderboard(id, { page, limit });
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Update a badge' })
  @ApiResponse({
    status: 200,
    description: 'Badge updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Badge not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBadgeDto: UpdateBadgeDto,
  ) {
    return this.badgesService.update(id, updateBadgeDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Delete a badge' })
  @ApiResponse({
    status: 200,
    description: 'Badge deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Badge not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.badgesService.remove(id);
  }
}

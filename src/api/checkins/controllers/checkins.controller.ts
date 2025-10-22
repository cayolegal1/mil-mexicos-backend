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
import { CheckinsService } from '../services/checkins.service';
import { CreateCheckinDto } from '../dto/create-checkin.dto';
import { CreateCheckinWithImageDto } from '../dto/create-checkin-with-image.dto';
import { UpdateCheckinDto } from '../dto/update-checkin.dto';
import { ValidateLocationDto } from '../dto/validate-location.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import type { User } from '@prisma/client';

@ApiTags('Checkins')
@Controller('checkins')
export class CheckinsController {
  constructor(private readonly checkinsService: CheckinsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create a new checkin' })
  @ApiResponse({
    status: 201,
    description: 'Checkin created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(
    @Body() createCheckinDto: CreateCheckinDto,
    @CurrentUser() user: User,
  ) {
    return this.checkinsService.create(createCheckinDto, user.id);
  }

  @Post('with-image')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create a new checkin with image auto-approval' })
  @ApiResponse({
    status: 201,
    description: 'Checkin created successfully with auto-approval',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  createWithImage(
    @Body() createCheckinDto: CreateCheckinWithImageDto,
    @CurrentUser() user: User,
  ) {
    return this.checkinsService.createWithImage(createCheckinDto, user.id);
  }

  @Post('validate-location')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Validate user location for a challenge' })
  @ApiResponse({
    status: 200,
    description: 'Location validation result',
    schema: {
      type: 'object',
      properties: {
        isValid: { type: 'boolean' },
        distance: { type: 'number', description: 'Distance in meters' },
        requiredRadius: { type: 'number', description: 'Required radius in meters' },
        challengeName: { type: 'string' },
        locationName: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Challenge not found' })
  validateLocation(@Body() validateLocationDto: ValidateLocationDto) {
    return this.checkinsService.validateLocation(
      validateLocationDto.challengeId,
      validateLocationDto.latitude,
      validateLocationDto.longitude,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all checkins' })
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
    name: 'userId',
    required: false,
    type: Number,
    description: 'Filter by user ID',
  })
  @ApiQuery({
    name: 'challengeId',
    required: false,
    type: Number,
    description: 'Filter by challenge ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Checkins retrieved successfully',
    type: PaginatedResponseDto,
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('userId') userId?: number,
    @Query('challengeId') challengeId?: number,
  ) {
    return this.checkinsService.findAll({ page, limit }, userId, challengeId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get checkins by user ID' })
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
    description: 'User checkins retrieved successfully',
  })
  getUserCheckins(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.checkinsService.getUserCheckins(userId, page, limit);
  }

  @Get('challenge/:challengeId')
  @ApiOperation({ summary: 'Get checkins by challenge ID' })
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
    description: 'Challenge checkins retrieved successfully',
  })
  getChallengeCheckins(
    @Param('challengeId', ParseIntPipe) challengeId: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.checkinsService.getChallengeCheckins(challengeId, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a checkin by ID' })
  @ApiResponse({
    status: 200,
    description: 'Checkin retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Checkin not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.checkinsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Update a checkin' })
  @ApiResponse({
    status: 200,
    description: 'Checkin updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Checkin not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCheckinDto: UpdateCheckinDto,
    @CurrentUser() user: User,
  ) {
    return this.checkinsService.update(id, updateCheckinDto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Delete a checkin' })
  @ApiResponse({
    status: 200,
    description: 'Checkin deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Checkin not found' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.checkinsService.remove(id, user.id);
  }

  @Post(':id/verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Verify a checkin location' })
  @ApiResponse({
    status: 200,
    description: 'Checkin verified successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Checkin not found' })
  verifyCheckin(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { isVerified: boolean },
    @CurrentUser() user: User,
  ) {
    return this.checkinsService.verifyCheckin(id, body.isVerified, user.id);
  }
}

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
import { ChallengesService } from '../services/challenges.service';
import { CreateChallengeDto } from '../dto/create-challenge.dto';
import { UpdateChallengeDto } from '../dto/update-challenge.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import type { User } from '@prisma/client';

@ApiTags('Challenges')
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create a new challenge' })
  @ApiResponse({
    status: 201,
    description: 'Challenge created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  create(
    @Body() createChallengeDto: CreateChallengeDto,
    @CurrentUser() user: User,
  ) {
    return this.challengesService.create(createChallengeDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all challenges' })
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
  @ApiQuery({
    name: 'isGeolocated',
    required: false,
    type: Boolean,
    description: 'Filter by geolocation requirement',
  })
  @ApiResponse({
    status: 200,
    description: 'Challenges retrieved successfully',
    type: PaginatedResponseDto,
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
    @Query('isGeolocated') isGeolocated?: boolean,
    @CurrentUser() user?: User,
  ) {
    const subscriptionTier = user?.subscriptionTier || 'free';
    return this.challengesService.findAll(
      { page, limit },
      category,
      isGeolocated,
      subscriptionTier,
    );
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all challenge categories' })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
  })
  getCategories() {
    return this.challengesService.getCategories();
  }

  @Get('categories/:category/subcategories')
  @ApiOperation({ summary: 'Get subcategories for a category' })
  @ApiResponse({
    status: 200,
    description: 'Subcategories retrieved successfully',
  })
  getSubcategories(@Param('category') category: string) {
    return this.challengesService.getSubcategories(category);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a challenge by ID' })
  @ApiResponse({
    status: 200,
    description: 'Challenge retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Challenge not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.challengesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Update a challenge' })
  @ApiResponse({
    status: 200,
    description: 'Challenge updated successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Challenge not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateChallengeDto: UpdateChallengeDto,
    @CurrentUser() user: User,
  ) {
    return this.challengesService.update(id, updateChallengeDto, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Delete a challenge' })
  @ApiResponse({
    status: 200,
    description: 'Challenge deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Challenge not found' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: User) {
    return this.challengesService.remove(id, user.id);
  }
}

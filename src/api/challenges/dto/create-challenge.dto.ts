import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsEnum,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateChallengeDto {
  @ApiProperty({
    description: 'Challenge title',
    example: 'Visit Pueblos Mágicos',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  @ApiProperty({
    description: 'Challenge description',
    example: 'Visit at least 5 Pueblos Mágicos in Mexico',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  description: string;

  @ApiProperty({
    description: 'Challenge image URL',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({
    description: 'Challenge difficulty level',
    example: 'easy',
    enum: ['easy', 'medium', 'hard'],
  })
  @IsEnum(['easy', 'medium', 'hard'])
  difficulty: string;

  @ApiProperty({
    description: 'Challenge category',
    example: 'Pueblos Mágicos',
  })
  @IsString()
  category: string;

  @ApiProperty({
    description: 'Challenge subcategory',
    example: 'Historical',
    required: false,
  })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty({
    description: 'XP reward for completing the challenge',
    example: 100,
  })
  @IsNumber()
  xpReward: number;

  @ApiProperty({
    description: 'Whether the challenge requires geolocation',
    example: true,
  })
  @IsBoolean()
  isGeolocated: boolean;

  @ApiProperty({
    description: 'Validation radius in meters (for geolocated challenges)',
    example: 100,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  validationRadius?: number;

  @ApiProperty({
    description: 'Access level required',
    example: 'public',
    enum: ['public', 'tier1', 'tier2'],
  })
  @IsEnum(['public', 'tier1', 'tier2'])
  access: string;

  @ApiProperty({
    description: 'Location ID (for geolocated challenges)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  locationId?: number;

  @ApiProperty({
    description: 'Total distance in kilometers',
    example: 220.5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  totalDistance?: number;

  @ApiProperty({
    description: 'Minimum cost in USD',
    example: 500,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  minCost?: number;

  @ApiProperty({
    description: 'Maximum cost in USD',
    example: 2000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  maxCost?: number;

  @ApiProperty({
    description: 'Best season to do the challenge',
    example: 'Primavera',
    required: false,
  })
  @IsOptional()
  @IsString()
  bestSeason?: string;

  @ApiProperty({
    description: 'Estimated duration in days',
    example: 7,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  estimatedDuration?: number;

  @ApiProperty({
    description: 'Challenge video URL',
    example: 'https://example.com/video.mp4',
    required: false,
  })
  @IsOptional()
  @IsString()
  videoUrl?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
} from 'class-validator';

export class CreateBadgeDto {
  @ApiProperty({
    description: 'Badge name',
    example: 'First Checkin',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Badge description',
    example: 'Complete your first checkin',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Badge image URL',
    example: 'https://example.com/badge.png',
  })
  @IsString()
  image: string;

  @ApiProperty({
    description: 'Badge category',
    example: 'milestone',
    enum: ['milestone', 'transport', 'challenge', 'special'],
  })
  @IsEnum(['milestone', 'transport', 'challenge', 'special'])
  category: string;

  @ApiProperty({
    description: 'Badge criteria (JSON string)',
    example: '{"type": "checkins", "count": 1}',
  })
  @IsString()
  criteria: string;

  @ApiProperty({
    description: 'XP reward for earning the badge',
    example: 50,
  })
  @IsNumber()
  xpReward: number;

  @ApiProperty({
    description: 'Challenge ID (if badge is related to a specific challenge)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  challengeId?: number;
}

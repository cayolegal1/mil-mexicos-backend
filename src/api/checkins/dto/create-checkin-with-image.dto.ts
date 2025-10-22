import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsBoolean,
} from 'class-validator';

export class CreateCheckinWithImageDto {
  @ApiProperty({
    description: 'Challenge ID',
    example: 1,
  })
  @IsNumber()
  challengeId: number;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: 19.4326,
    required: false,
  })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: -99.1332,
    required: false,
  })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiProperty({
    description: 'Transport mode used',
    example: 'foot',
    enum: [
      'foot',
      'bike',
      'motorcycle',
      'car',
      'bus',
      'train',
      'plane',
      'boat',
    ],
    required: false,
  })
  @IsOptional()
  @IsEnum([
    'foot',
    'bike',
    'motorcycle',
    'car',
    'bus',
    'train',
    'plane',
    'boat',
  ])
  transportMode?: string;

  @ApiProperty({
    description: 'Checkin notes',
    example: 'Amazing place!',
    required: false,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Checkin image URL (from upload endpoint)',
    example: '/uploads/checkins/123e4567-e89b-12d3-a456-426614174000.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({
    description: 'Whether the image was auto-approved',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isAutoApproved?: boolean;

  @ApiProperty({
    description: 'Confidence score of auto-approval (0-100)',
    example: 85,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  approvalConfidence?: number;
}

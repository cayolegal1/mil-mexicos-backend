import { ApiProperty } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsEnum,
  IsLatitude,
  IsLongitude,
} from 'class-validator';

export class CreateCheckinDto {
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
    description: 'Checkin comment',
    example: 'Amazing place!',
    required: false,
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiProperty({
    description: 'Checkin image URL',
    example: 'https://example.com/photo.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  image?: string;
}

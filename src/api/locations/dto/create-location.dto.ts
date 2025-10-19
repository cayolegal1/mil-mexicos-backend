import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateLocationDto {
  @ApiProperty({
    description: 'Location name',
    example: 'Tulum',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Location description',
    example: 'Beautiful beach destination in Quintana Roo',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Location image URL',
    example: 'https://example.com/tulum.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: 20.2119,
  })
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: -87.4654,
  })
  @IsNumber()
  longitude: number;

  @ApiProperty({
    description: 'Street address',
    example: 'Carretera Tulum-Boca Paila',
    required: false,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    description: 'City name',
    example: 'Tulum',
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'State name',
    example: 'Quintana Roo',
    required: false,
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({
    description: 'Country name',
    example: 'Mexico',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Location category',
    example: 'beach',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    description: 'Location subcategory',
    example: 'archeological_site',
    required: false,
  })
  @IsOptional()
  @IsString()
  subcategory?: string;

  @ApiProperty({
    description: 'Location rating',
    example: 4.5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  rating?: number;

  @ApiProperty({
    description: 'Number of reviews',
    example: 1250,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  reviewCount?: number;

  @ApiProperty({
    description: 'Is location active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Is premium location',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isPro?: boolean;

  @ApiProperty({
    description: 'Is magical town',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isMagicalTown?: boolean;

  @ApiProperty({
    description: 'Location video URL',
    example: 'https://example.com/video.mp4',
    required: false,
  })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({
    description: 'Entry fee in USD',
    example: 100,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  fee?: number;

  @ApiProperty({
    description: 'Opening hours',
    example: '9:00 AM - 6:00 PM',
    required: false,
  })
  @IsOptional()
  @IsString()
  openingHours?: string;

  @ApiProperty({
    description: 'Depth in meters',
    example: 15.5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  depth?: number;

  @ApiProperty({
    description: 'Visitor tips (JSON string)',
    example: '["Lleva cámara", "Visita en primavera"]',
    required: false,
  })
  @IsOptional()
  @IsString()
  visitorTips?: string;

  @ApiProperty({
    description: 'Combo tickets (JSON string)',
    example: '[{"name": "Con Guanajuato", "price": 150}]',
    required: false,
  })
  @IsOptional()
  @IsString()
  comboTickets?: string;
}

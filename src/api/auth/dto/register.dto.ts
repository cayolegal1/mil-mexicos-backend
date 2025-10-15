import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'password123',
    minLength: 6,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({
    description: 'User location',
    example: 'Mexico City',
    required: false,
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({
    description: 'Google OAuth ID',
    example: 'google_123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  googleId?: string;

  @ApiProperty({
    description: 'Facebook OAuth ID',
    example: 'facebook_123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  facebookId?: string;

  @ApiProperty({
    description: 'TikTok OAuth ID',
    example: 'tiktok_123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  tiktokId?: string;
}

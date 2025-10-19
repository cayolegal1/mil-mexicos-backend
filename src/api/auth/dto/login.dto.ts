import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  ValidateIf,
} from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@example.com',
    required: false,
  })
  @ValidateIf((o) => !o.googleId && !o.facebookId && !o.tiktokId)
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'User password',
    example: 'password123',
    minLength: 6,
    required: false,
  })
  @ValidateIf((o) => !o.googleId && !o.facebookId && !o.tiktokId)
  @IsString()
  @MinLength(6)
  password?: string;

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

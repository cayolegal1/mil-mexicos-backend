import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsLatitude, IsLongitude } from 'class-validator';

export class ValidateLocationDto {
  @ApiProperty({
    description: 'Challenge ID to validate location for',
    example: 1,
  })
  @IsNumber()
  challengeId: number;

  @ApiProperty({
    description: 'User latitude coordinate',
    example: 20.6829,
  })
  @IsLatitude()
  latitude: number;

  @ApiProperty({
    description: 'User longitude coordinate',
    example: -88.5686,
  })
  @IsLongitude()
  longitude: number;
}

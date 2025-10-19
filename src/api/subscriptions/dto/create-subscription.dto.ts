import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional } from 'class-validator';

export enum SubscriptionTier {
  FREE = 'free',
  TIER1 = 'tier1',
  TIER2 = 'tier2',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export class CreateSubscriptionDto {
  @ApiProperty({
    enum: SubscriptionTier,
    description: 'Subscription tier',
    example: SubscriptionTier.TIER1,
  })
  @IsEnum(SubscriptionTier)
  tier: SubscriptionTier;

  @ApiProperty({
    enum: BillingCycle,
    description: 'Billing cycle',
    example: BillingCycle.MONTHLY,
  })
  @IsEnum(BillingCycle)
  billingCycle: BillingCycle;

  @ApiProperty({
    description: 'Stripe price ID',
    example: 'price_tier1_monthly',
    required: false,
  })
  @IsOptional()
  @IsString()
  priceId?: string;

  @ApiProperty({
    description: 'Stripe customer ID',
    example: 'cus_1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  customerId?: string;
}

export class UpdateSubscriptionDto {
  @ApiProperty({
    enum: SubscriptionTier,
    description: 'Subscription tier',
    required: false,
  })
  @IsOptional()
  @IsEnum(SubscriptionTier)
  tier?: SubscriptionTier;

  @ApiProperty({
    enum: BillingCycle,
    description: 'Billing cycle',
    required: false,
  })
  @IsOptional()
  @IsEnum(BillingCycle)
  billingCycle?: BillingCycle;

  @ApiProperty({
    description: 'Subscription status',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;
}

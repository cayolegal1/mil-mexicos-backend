import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCookieAuth,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { SubscriptionsService } from '../services/subscriptions.service';
import {
  CreateSubscriptionDto,
  SubscriptionTier,
  BillingCycle,
} from '../dto/create-subscription.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { User } from '@prisma/client';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session' })
  @ApiResponse({
    status: 201,
    description: 'Checkout session created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createCheckout(
    @CurrentUser() user: User,
    @Body() body: { tier: SubscriptionTier; billingCycle: BillingCycle },
  ) {
    const { sessionId, url } =
      await this.subscriptionsService.createCheckoutSession(
        user.id,
        body.tier,
        body.billingCycle,
      );

    return {
      sessionId,
      url,
    };
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe webhook handler' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async handleWebhook(@Req() req: Request, @Res() res: Response) {
    const sig = req.headers['stripe-signature'] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = require('stripe').webhooks.constructEvent(
        req.body,
        sig,
        endpointSecret,
      );
    } catch (err) {
      console.log(`Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    await this.subscriptionsService.handleWebhook(event);

    res.json({ received: true });
  }

  @Get('current')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user subscription' })
  @ApiResponse({
    status: 200,
    description: 'Current subscription retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCurrentSubscription(@CurrentUser() user: User) {
    return this.subscriptionsService.getUserSubscription(user.id);
  }

  @Delete('cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Cancel current subscription' })
  @ApiResponse({
    status: 200,
    description: 'Subscription canceled successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'No active subscription found' })
  async cancelSubscription(@CurrentUser() user: User) {
    await this.subscriptionsService.cancelSubscription(user.id);
    return { message: 'Subscription canceled successfully' };
  }

  @Get('pricing')
  @ApiOperation({ summary: 'Get subscription pricing information' })
  @ApiResponse({
    status: 200,
    description: 'Pricing information retrieved successfully',
  })
  async getPricing() {
    return {
      tiers: {
        free: {
          name: 'Free',
          price: 0,
          features: [
            '1 national challenge',
            'Unlimited check-ins',
            'Basic leaderboards',
            'Ads included',
          ],
        },
        tier1: {
          name: 'Tier 1',
          monthly: { price: 4.99, priceId: 'price_tier1_monthly' },
          yearly: {
            price: 49.99,
            priceId: 'price_tier1_yearly',
            savings: '17%',
          },
          features: [
            'Access to local pins',
            'Ad-free experience',
            'Priority support',
            '7-day free trial',
          ],
        },
        tier2: {
          name: 'Tier 2',
          monthly: { price: 7.99, priceId: 'price_tier2_monthly' },
          yearly: {
            price: 79.99,
            priceId: 'price_tier2_yearly',
            savings: '17%',
          },
          features: [
            'Full access to all challenges',
            'Advanced analytics',
            'Premium badges',
            'Early access to new features',
          ],
        },
      },
    };
  }
}

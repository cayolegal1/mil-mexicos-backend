import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../core/database/prisma.service';
import {
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  SubscriptionTier,
  BillingCycle,
} from '../dto/create-subscription.dto';
import Stripe from 'stripe';

@Injectable()
export class SubscriptionsService {
  private stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const stripeKey =
      this.configService.get<string>('STRIPE_SECRET_KEY') || 'abc';
    if (!stripeKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    this.stripe = new Stripe(stripeKey, {
      apiVersion: '2024-06-20',
    });
  }

  // Pricing configuration based on business rules
  private readonly pricing = {
    [SubscriptionTier.TIER1]: {
      monthly: { priceId: 'price_tier1_monthly', amount: 499 }, // $4.99
      yearly: { priceId: 'price_tier1_yearly', amount: 4999 }, // $49.99
    },
    [SubscriptionTier.TIER2]: {
      monthly: { priceId: 'price_tier2_monthly', amount: 799 }, // $7.99
      yearly: { priceId: 'price_tier2_yearly', amount: 7999 }, // $79.99
    },
  };

  async createCheckoutSession(
    userId: number,
    tier: SubscriptionTier,
    billingCycle: BillingCycle,
  ): Promise<{ sessionId: string; url: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user already has an active subscription
    const existingSubscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ['active', 'trialing'] },
      },
    });

    if (existingSubscription) {
      throw new BadRequestException('User already has an active subscription');
    }

    if (tier === SubscriptionTier.FREE) {
      throw new BadRequestException(
        'Cannot create checkout session for free tier',
      );
    }

    const priceConfig = this.pricing[tier][billingCycle];
    const trialDays = tier === SubscriptionTier.TIER1 ? 7 : 0; // 7-day trial for Tier1

    // Create or retrieve Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: userId.toString() },
      });
      customerId = customer.id;

      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId },
      });
    }

    // Create checkout session
    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceConfig.priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${this.configService.get<string>('FRONTEND_URL')}/app/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get<string>('FRONTEND_URL')}/app/subscription/cancel`,
      subscription_data: {
        trial_period_days: trialDays,
        metadata: {
          userId: userId.toString(),
          tier: tier,
          billingCycle: billingCycle,
        },
      },
      metadata: {
        userId: userId.toString(),
        tier: tier,
        billingCycle: billingCycle,
      },
    });

    return {
      sessionId: session.id,
      url: session.url || '',
    };
  }

  async handleWebhook(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object);
        break;
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await this.handlePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
    }
  }

  private async handleCheckoutCompleted(
    session: Stripe.Checkout.Session,
  ): Promise<void> {
    if (!session.metadata) {
      throw new Error('Session metadata is missing');
    }
    const userId = parseInt(session.metadata.userId);
    const tier = session.metadata.tier as SubscriptionTier;
    const billingCycle = session.metadata.billingCycle as BillingCycle;

    const subscription = await this.stripe.subscriptions.retrieve(
      session.subscription as string,
    );

    // Create subscription record
    await this.prisma.subscription.create({
      data: {
        userId,
        stripeSubscriptionId: subscription.id,
        stripeCustomerId: subscription.customer as string,
        tier,
        billingCycle,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        trialStart: subscription.trial_start
          ? new Date(subscription.trial_start * 1000)
          : null,
        trialEnd: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : null,
      },
    });

    // Update user tier
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionTier: tier,
        subscriptionEndsAt: new Date(subscription.current_period_end * 1000),
      },
    });

    // Send welcome email
    await this.sendSubscriptionWelcomeEmail(userId, tier);
  }

  private async handleSubscriptionUpdated(
    subscription: Stripe.Subscription,
  ): Promise<void> {
    await this.prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: {
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });

    // Update user tier if subscription is active
    if (subscription.status === 'active') {
      const dbSubscription = await this.prisma.subscription.findFirst({
        where: { stripeSubscriptionId: subscription.id },
      });

      if (dbSubscription) {
        await this.prisma.user.update({
          where: { id: dbSubscription.userId },
          data: {
            subscriptionTier: dbSubscription.tier,
            subscriptionEndsAt: new Date(
              subscription.current_period_end * 1000,
            ),
          },
        });
      }
    }
  }

  private async handleSubscriptionDeleted(
    subscription: Stripe.Subscription,
  ): Promise<void> {
    await this.prisma.subscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { status: 'canceled' },
    });

    const dbSubscription = await this.prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscription.id },
    });

    if (dbSubscription) {
      // Downgrade user to free tier
      await this.prisma.user.update({
        where: { id: dbSubscription.userId },
        data: {
          subscriptionTier: 'free',
          subscriptionEndsAt: null,
        },
      });
    }
  }

  private async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    // Log successful payment
    await this.prisma.payment.create({
      data: {
        stripeInvoiceId: invoice.id,
        amount: invoice.amount_paid,
        currency: invoice.currency,
        status: 'succeeded',
        paidAt: invoice.status_transitions?.paid_at
          ? new Date(invoice.status_transitions.paid_at * 1000)
          : null,
      },
    });
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    // Log failed payment
    await this.prisma.payment.create({
      data: {
        stripeInvoiceId: invoice.id,
        amount: invoice.amount_due,
        currency: invoice.currency,
        status: 'failed',
        paidAt: null,
      },
    });

    // Send payment failure notification
    const subscription = await this.prisma.subscription.findFirst({
      where: { stripeCustomerId: invoice.customer as string },
    });

    if (subscription) {
      await this.prisma.notification.create({
        data: {
          userId: subscription.userId,
          type: 'payment_failed',
          title: 'Payment Failed',
          message:
            'Your subscription payment failed. Please update your payment method.',
          data: JSON.stringify({ invoiceId: invoice.id }),
        },
      });
    }
  }

  async getUserSubscription(userId: number): Promise<any> {
    return this.prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancelSubscription(userId: number): Promise<void> {
    const subscription = await this.prisma.subscription.findFirst({
      where: { userId, status: 'active' },
    });

    if (!subscription) {
      throw new NotFoundException('No active subscription found');
    }

    await this.stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'canceled' },
    });
  }

  private async sendSubscriptionWelcomeEmail(
    userId: number,
    tier: SubscriptionTier,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user) {
      await this.prisma.notification.create({
        data: {
          userId,
          type: 'subscription_activated',
          title: 'Welcome to Premium!',
          message: `Your ${tier} subscription has been activated. Enjoy your premium features!`,
        },
      });
    }
  }

  // Business rules validation
  async validateUserAccess(userId: number, feature: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscriptions: {
          where: { status: 'active' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) return false;

    const subscription = user.subscriptions[0];

    switch (feature) {
      case 'local_pins':
        return (
          user.subscriptionTier === 'tier1' || user.subscriptionTier === 'tier2'
        );
      case 'ad_free':
        return (
          user.subscriptionTier === 'tier1' || user.subscriptionTier === 'tier2'
        );
      case 'full_access':
        return user.subscriptionTier === 'tier2';
      case 'national_challenge':
        return true; // Free users get 1 national challenge
      default:
        return false;
    }
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/core/database/prisma.service';

describe('Subscriptions (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let accessToken: string;
  let userId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up test data
    await prismaService.subscription.deleteMany();
    await prismaService.user.deleteMany({
      where: {
        email: {
          contains: 'test@',
        },
      },
    });

    // Create test user and login
    await request(app.getHttpServer()).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });

    accessToken = loginResponse.body.accessToken;
    userId = loginResponse.body.user.id;
  });

  describe('/api/subscriptions/pricing (GET)', () => {
    it('should get pricing information', () => {
      return request(app.getHttpServer())
        .get('/api/subscriptions/pricing')
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('tiers');
          expect(res.body.tiers).toHaveProperty('free');
          expect(res.body.tiers).toHaveProperty('tier1');
          expect(res.body.tiers).toHaveProperty('tier2');
          expect(res.body.tiers.free.price).toBe(0);
          expect(res.body.tiers.tier1.monthly.price).toBe(4.99);
          expect(res.body.tiers.tier2.monthly.price).toBe(7.99);
        });
    });
  });

  describe('/api/subscriptions/checkout (POST)', () => {
    it('should create checkout session for tier1 monthly', () => {
      const checkoutData = {
        tier: 'tier1',
        billingCycle: 'monthly',
      };

      return request(app.getHttpServer())
        .post('/api/subscriptions/checkout')
        .set('Cookie', `access_token=${accessToken}`)
        .send(checkoutData)
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('sessionId');
          expect(res.body).toHaveProperty('url');
          expect(res.body.url).toContain('checkout.stripe.com');
        });
    });

    it('should create checkout session for tier2 yearly', () => {
      const checkoutData = {
        tier: 'tier2',
        billingCycle: 'yearly',
      };

      return request(app.getHttpServer())
        .post('/api/subscriptions/checkout')
        .set('Cookie', `access_token=${accessToken}`)
        .send(checkoutData)
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('sessionId');
          expect(res.body).toHaveProperty('url');
        });
    });

    it('should not create checkout session without authentication', () => {
      const checkoutData = {
        tier: 'tier1',
        billingCycle: 'monthly',
      };

      return request(app.getHttpServer())
        .post('/api/subscriptions/checkout')
        .send(checkoutData)
        .expect(401);
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/subscriptions/checkout')
        .set('Cookie', `access_token=${accessToken}`)
        .send({})
        .expect(400);
    });
  });

  describe('/api/subscriptions/current (GET)', () => {
    it('should get current subscription', () => {
      return request(app.getHttpServer())
        .get('/api/subscriptions/current')
        .set('Cookie', `access_token=${accessToken}`)
        .expect(200);
    });

    it('should not get subscription without authentication', () => {
      return request(app.getHttpServer())
        .get('/api/subscriptions/current')
        .expect(401);
    });
  });

  describe('/api/subscriptions/cancel (DELETE)', () => {
    it('should not cancel subscription without active subscription', () => {
      return request(app.getHttpServer())
        .delete('/api/subscriptions/cancel')
        .set('Cookie', `access_token=${accessToken}`)
        .expect(404);
    });

    it('should not cancel subscription without authentication', () => {
      return request(app.getHttpServer())
        .delete('/api/subscriptions/cancel')
        .expect(401);
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/core/database/prisma.service';

describe('Admin (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let adminToken: string;
  let adminId: number;
  let userToken: string;
  let userId: number;
  let checkinId: number;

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
    await prismaService.checkin.deleteMany();
    await prismaService.challenge.deleteMany();
    await prismaService.user.deleteMany({
      where: {
        email: {
          contains: 'test@',
        },
      },
    });

    // Create admin user
    const adminUser = await prismaService.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'hashedpassword',
        isAdmin: true,
        subscriptionTier: 'tier2',
      },
    });

    adminId = adminUser.id;

    // Create regular user
    await request(app.getHttpServer()).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@test.com',
      password: 'password123',
    });

    const userLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'user@test.com',
        password: 'password123',
      });

    userToken = userLoginResponse.body.accessToken;
    userId = userLoginResponse.body.user.id;

    // Create test challenge
    const challenge = await prismaService.challenge.create({
      data: {
        title: 'Test Challenge',
        description: 'Test challenge description',
        difficulty: 'easy',
        category: 'magical_towns',
        xpReward: 100,
        isActive: true,
        isGeolocated: true,
        validationRadius: 100,
        createdById: userId,
      },
    });

    // Create test checkin
    const checkin = await prismaService.checkin.create({
      data: {
        userId,
        challengeId: challenge.id,
        latitude: 19.4326,
        longitude: -99.1332,
        notes: 'Test checkin',
        image: 'test-image.jpg',
        transportMode: 'foot',
        isPublic: true,
        isVerified: false, // Pending moderation
      },
    });

    checkinId = checkin.id;

    // Mock admin authentication (in real app, this would be done through proper JWT)
    adminToken = 'mock-admin-token';
  });

  describe('/api/admin/moderate-photos (GET)', () => {
    it('should get photos for moderation', () => {
      return request(app.getHttpServer())
        .get('/api/admin/moderate-photos')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(Array.isArray(res.body.data)).toBe(true);
          if (res.body.data.length > 0) {
            expect(res.body.data[0]).toHaveProperty('id');
            expect(res.body.data[0]).toHaveProperty('image');
            expect(res.body.data[0]).toHaveProperty('isVerified', false);
          }
        });
    });

    it('should not get photos without admin access', () => {
      return request(app.getHttpServer())
        .get('/api/admin/moderate-photos')
        .set('Cookie', `access_token=${userToken}`)
        .expect(403);
    });

    it('should not get photos without authentication', () => {
      return request(app.getHttpServer())
        .get('/api/admin/moderate-photos')
        .expect(401);
    });
  });

  describe('/api/admin/moderate-photos/:id/approve (POST)', () => {
    it('should approve photo', () => {
      return request(app.getHttpServer())
        .post(`/api/admin/moderate-photos/${checkinId}/approve`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('isVerified', true);
          expect(res.body).toHaveProperty('verifiedAt');
        });
    });

    it('should not approve photo without admin access', () => {
      return request(app.getHttpServer())
        .post(`/api/admin/moderate-photos/${checkinId}/approve`)
        .set('Cookie', `access_token=${userToken}`)
        .expect(403);
    });
  });

  describe('/api/admin/moderate-photos/:id/reject (POST)', () => {
    it('should reject photo', () => {
      const rejectData = {
        reason: 'Inappropriate content',
      };

      return request(app.getHttpServer())
        .post(`/api/admin/moderate-photos/${checkinId}/reject`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(rejectData)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('message');
        });
    });

    it('should not reject photo without admin access', () => {
      const rejectData = {
        reason: 'Inappropriate content',
      };

      return request(app.getHttpServer())
        .post(`/api/admin/moderate-photos/${checkinId}/reject`)
        .set('Cookie', `access_token=${userToken}`)
        .send(rejectData)
        .expect(403);
    });
  });

  describe('/api/admin/config-radius (GET)', () => {
    it('should get radius configuration', () => {
      return request(app.getHttpServer())
        .get('/api/admin/config-radius')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('locations');
          expect(res.body).toHaveProperty('defaultRadius');
          expect(Array.isArray(res.body.locations)).toBe(true);
        });
    });

    it('should not get radius config without admin access', () => {
      return request(app.getHttpServer())
        .get('/api/admin/config-radius')
        .set('Cookie', `access_token=${userToken}`)
        .expect(403);
    });
  });

  describe('/api/admin/analytics/usage (GET)', () => {
    it('should get usage analytics', () => {
      return request(app.getHttpServer())
        .get('/api/admin/analytics/usage')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('summary');
          expect(res.body.summary).toHaveProperty('totalCheckins');
          expect(res.body.summary).toHaveProperty('totalUsers');
          expect(res.body.summary).toHaveProperty('totalChallenges');
        });
    });

    it('should not get analytics without admin access', () => {
      return request(app.getHttpServer())
        .get('/api/admin/analytics/usage')
        .set('Cookie', `access_token=${userToken}`)
        .expect(403);
    });
  });

  describe('/api/admin/users (GET)', () => {
    it('should get all users', () => {
      return request(app.getHttpServer())
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should not get users without admin access', () => {
      return request(app.getHttpServer())
        .get('/api/admin/users')
        .set('Cookie', `access_token=${userToken}`)
        .expect(403);
    });
  });

  describe('/api/admin/users/:id/block (PATCH)', () => {
    it('should block user', () => {
      const blockData = {
        blocked: true,
        reason: 'Violation of terms',
      };

      return request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/block`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(blockData)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('isActive', false);
        });
    });

    it('should not block user without admin access', () => {
      const blockData = {
        blocked: true,
        reason: 'Violation of terms',
      };

      return request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/block`)
        .set('Cookie', `access_token=${userToken}`)
        .send(blockData)
        .expect(403);
    });
  });
});

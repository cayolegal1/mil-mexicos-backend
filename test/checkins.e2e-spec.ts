import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/core/database/prisma.service';

describe('Checkins (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let accessToken: string;
  let userId: number;
  let challengeId: number;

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

    challengeId = challenge.id;
  });

  describe('/api/checkins (POST)', () => {
    it('should create a new checkin', () => {
      const checkinData = {
        challengeId,
        latitude: 19.4326,
        longitude: -99.1332,
        notes: 'Test checkin',
        transportMode: 'foot',
        isPublic: true,
      };

      return request(app.getHttpServer())
        .post('/api/checkins')
        .set('Cookie', `access_token=${accessToken}`)
        .send(checkinData)
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body).toHaveProperty('userId', userId);
          expect(res.body).toHaveProperty('challengeId', challengeId);
          expect(res.body).toHaveProperty('latitude', checkinData.latitude);
          expect(res.body).toHaveProperty('longitude', checkinData.longitude);
          expect(res.body).toHaveProperty('notes', checkinData.notes);
          expect(res.body).toHaveProperty(
            'transportMode',
            checkinData.transportMode,
          );
        });
    });

    it('should not create checkin without authentication', () => {
      const checkinData = {
        challengeId,
        latitude: 19.4326,
        longitude: -99.1332,
        notes: 'Test checkin',
        transportMode: 'foot',
      };

      return request(app.getHttpServer())
        .post('/api/checkins')
        .send(checkinData)
        .expect(401);
    });

    it('should not create checkin for non-existent challenge', () => {
      const checkinData = {
        challengeId: 99999,
        latitude: 19.4326,
        longitude: -99.1332,
        notes: 'Test checkin',
        transportMode: 'foot',
      };

      return request(app.getHttpServer())
        .post('/api/checkins')
        .set('Cookie', `access_token=${accessToken}`)
        .send(checkinData)
        .expect(404);
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/checkins')
        .set('Cookie', `access_token=${accessToken}`)
        .send({})
        .expect(400);
    });
  });

  describe('/api/checkins (GET)', () => {
    beforeEach(async () => {
      // Create test checkins
      await prismaService.checkin.createMany({
        data: [
          {
            userId,
            challengeId,
            latitude: 19.4326,
            longitude: -99.1332,
            notes: 'Test checkin 1',
            transportMode: 'foot',
            isPublic: true,
            isVerified: true,
          },
          {
            userId,
            challengeId,
            latitude: 19.4327,
            longitude: -99.1333,
            notes: 'Test checkin 2',
            transportMode: 'bike',
            isPublic: true,
            isVerified: false,
          },
        ],
      });
    });

    it('should get all checkins', () => {
      return request(app.getHttpServer())
        .get('/api/checkins')
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(res.body).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.data.length).toBeGreaterThan(0);
        });
    });

    it('should get checkins with pagination', () => {
      return request(app.getHttpServer())
        .get('/api/checkins?page=1&limit=1')
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page', 1);
          expect(res.body).toHaveProperty('limit', 1);
          expect(res.body.data.length).toBeLessThanOrEqual(1);
        });
    });

    it('should filter checkins by user', () => {
      return request(app.getHttpServer())
        .get(`/api/checkins?userId=${userId}`)
        .expect(200)
        .expect((res: any) => {
          expect(
            res.body.data.every((checkin: any) => checkin.userId === userId),
          ).toBe(true);
        });
    });

    it('should filter checkins by challenge', () => {
      return request(app.getHttpServer())
        .get(`/api/checkins?challengeId=${challengeId}`)
        .expect(200)
        .expect((res: any) => {
          expect(
            res.body.data.every(
              (checkin: any) => checkin.challengeId === challengeId,
            ),
          ).toBe(true);
        });
    });
  });

  describe('/api/checkins/:id (GET)', () => {
    let checkinId: number;

    beforeEach(async () => {
      const checkin = await prismaService.checkin.create({
        data: {
          userId,
          challengeId,
          latitude: 19.4326,
          longitude: -99.1332,
          notes: 'Test checkin',
          transportMode: 'foot',
          isPublic: true,
        },
      });

      checkinId = checkin.id;
    });

    it('should get checkin by id', () => {
      return request(app.getHttpServer())
        .get(`/api/checkins/${checkinId}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id', checkinId);
          expect(res.body).toHaveProperty('userId', userId);
          expect(res.body).toHaveProperty('challengeId', challengeId);
        });
    });

    it('should return 404 for non-existent checkin', () => {
      return request(app.getHttpServer())
        .get('/api/checkins/99999')
        .expect(404);
    });
  });

  describe('/api/checkins/:id/verify (POST)', () => {
    let checkinId: number;

    beforeEach(async () => {
      const checkin = await prismaService.checkin.create({
        data: {
          userId,
          challengeId,
          latitude: 19.4326,
          longitude: -99.1332,
          notes: 'Test checkin',
          transportMode: 'foot',
          isPublic: true,
          isVerified: false,
        },
      });

      checkinId = checkin.id;
    });

    it('should verify checkin', () => {
      return request(app.getHttpServer())
        .post(`/api/checkins/${checkinId}/verify`)
        .set('Cookie', `access_token=${accessToken}`)
        .send({ isVerified: true })
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('isVerified', true);
          expect(res.body).toHaveProperty('verifiedAt');
        });
    });

    it('should not verify checkin without authentication', () => {
      return request(app.getHttpServer())
        .post(`/api/checkins/${checkinId}/verify`)
        .send({ isVerified: true })
        .expect(401);
    });
  });
});

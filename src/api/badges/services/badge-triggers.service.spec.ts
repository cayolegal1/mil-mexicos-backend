import { Test, TestingModule } from '@nestjs/testing';
import { BadgeTriggersService } from './badge-triggers.service';
import { PrismaService } from '../../../core/database/prisma.service';
import { MailService } from '../../mail/services/mail.service';
import { User, Checkin, Challenge } from '@prisma/client';

describe('BadgeTriggersService', () => {
  let service: BadgeTriggersService;
  let prismaService: PrismaService;

  const mockUser: User = {
    id: 1,
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedpassword',
    avatar: null,
    bio: null,
    location: null,
    isPro: false,
    subscriptionTier: 'free',
    subscriptionEndsAt: null,
    totalXp: 0,
    level: 1,
    totalDistance: 0,
    totalCheckins: 0,
    totalChallenges: 0,
    isActive: true,
    isVerified: false,
    isPublic: true,
    isAdmin: false,
    lastLoginAt: null,
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    googleId: null,
    facebookId: null,
    tiktokId: null,
  };

  const mockCheckins: Checkin[] = [
    {
      id: 1,
      notes: 'Test checkin',
      image: 'test.jpg',
      latitude: null,
      longitude: null,
      transportMode: 'foot',
      distance: null,
      xpEarned: 100,
      isVerified: true,
      verifiedAt: new Date(),
      isPublic: true,
      userId: 1,
      challengeId: 1,
      locationId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockChallenges: Challenge[] = [
    {
      id: 1,
      title: 'Test Challenge',
      description: 'Test description',
      image: null,
      difficulty: 'easy',
      category: 'magical_towns',
      subcategory: null,
      participantsCount: 0,
      completionCount: 0,
      xpReward: 100,
      isActive: true,
      isPro: false,
      isFeatured: false,
      access: 'public',
      isGeolocated: true,
      validationRadius: null,
      createdById: 1,
      locationId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BadgeTriggersService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            badge: {
              findFirst: jest.fn(),
              create: jest.fn(),
            },
            userBadge: {
              findMany: jest.fn(),
              create: jest.fn(),
            },
            notification: {
              create: jest.fn(),
            },
          },
        },
        {
          provide: MailService,
          useValue: {
            sendBadgeEarnedEmail: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BadgeTriggersService>(BadgeTriggersService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('checkAndAssignBadges', () => {
    it('should assign first check-in badge', async () => {
      const userWithCheckins = {
        ...mockUser,
        checkins: mockCheckins,
      };

      jest
        .spyOn(prismaService.user, 'findUnique')
        .mockResolvedValue(userWithCheckins);
      jest.spyOn(prismaService.userBadge, 'findMany').mockResolvedValue([]);
      jest
        .spyOn(prismaService.userBadge, 'create')
        .mockResolvedValue({} as any);
      jest.spyOn(prismaService.badge, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prismaService.badge, 'create').mockResolvedValue({} as any);
      jest.spyOn(prismaService.user, 'update').mockResolvedValue({} as any);
      jest
        .spyOn(prismaService.notification, 'create')
        .mockResolvedValue({} as any);

      await service.checkAndAssignBadges(1);

      expect(prismaService.userBadge.create).toHaveBeenCalled();
      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          totalXp: {
            increment: 50, // First check-in badge XP
          },
        },
      });
    });

    it('should not assign duplicate badges', async () => {
      const userWithCheckins = {
        ...mockUser,
        checkins: mockCheckins,
      };

      const existingBadge = {
        id: 1,
        name: 'First Steps',
        description: '1 check-in completed',
        image: '/badges/checkin-1.png',
        icon: '👣',
        category: 'checkins',
        xpReward: 50,
        isActive: true,
        challengeId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest
        .spyOn(prismaService.user, 'findUnique')
        .mockResolvedValue(userWithCheckins);
      jest
        .spyOn(prismaService.userBadge, 'create')
        .mockResolvedValue({} as any);
      jest
        .spyOn(prismaService.userBadge, 'findMany')
        .mockResolvedValue([{ badge: existingBadge } as any]);

      await service.checkAndAssignBadges(1);

      expect(prismaService.userBadge.create).not.toHaveBeenCalled();
    });
  });
});

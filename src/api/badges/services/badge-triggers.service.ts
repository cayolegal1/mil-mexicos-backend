import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { MailService } from '../../mail/services/mail.service';
import type { Badge, User, Checkin, Challenge } from '@prisma/client';

export interface BadgeTrigger {
  id: string;
  name: string;
  description: string;
  category: string;
  condition: (
    user: User,
    checkins: Checkin[],
    challenges: Challenge[],
  ) => boolean;
  badgeData: {
    name: string;
    description: string;
    image: string;
    icon?: string;
    category: string;
    xpReward: number;
  };
}

@Injectable()
export class BadgeTriggersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  // 25 Main Challenges Badges
  private readonly challengeBadges: BadgeTrigger[] = [
    {
      id: 'pueblos_magicos_5',
      name: 'Pueblos Mágicos Explorer',
      description: 'Visit 5 Pueblos Mágicos',
      category: 'challenges',
      condition: (user, checkins, challenges) => {
        const magicalTownCheckins = checkins.filter(
          (c: any) => c.challenge?.category === 'magical_towns',
        );
        return magicalTownCheckins.length >= 5;
      },
      badgeData: {
        name: 'Pueblos Mágicos Explorer',
        description: 'Visited 5 Pueblos Mágicos',
        image: '/badges/pueblos-magicos-5.png',
        icon: '🏘️',
        category: 'challenges',
        xpReward: 500,
      },
    },
    {
      id: 'archaeological_sites_3',
      name: 'Archaeological Explorer',
      description: 'Visit 3 Archaeological Sites',
      category: 'challenges',
      condition: (user, checkins, challenges) => {
        const archaeologicalCheckins = checkins.filter(
          (c: any) => c.challenge?.category === 'archaeological_sites',
        );
        return archaeologicalCheckins.length >= 3;
      },
      badgeData: {
        name: 'Archaeological Explorer',
        description: 'Visited 3 Archaeological Sites',
        image: '/badges/archaeological-3.png',
        icon: '🏛️',
        category: 'challenges',
        xpReward: 400,
      },
    },
    {
      id: 'beaches_5',
      name: 'Beach Lover',
      description: 'Visit 5 Beaches',
      category: 'challenges',
      condition: (user, checkins, challenges) => {
        const beachCheckins = checkins.filter(
          (c: any) => c.challenge?.category === 'beaches',
        );
        return beachCheckins.length >= 5;
      },
      badgeData: {
        name: 'Beach Lover',
        description: 'Visited 5 Beaches',
        image: '/badges/beaches-5.png',
        icon: '🏖️',
        category: 'challenges',
        xpReward: 300,
      },
    },
    {
      id: 'foodie_8',
      name: 'Mexican Foodie',
      description: 'Try 8 Mexican dishes',
      category: 'challenges',
      condition: (user, checkins, challenges) => {
        const foodCheckins = checkins.filter(
          (c: any) => c.challenge?.category === 'culinary',
        );
        return foodCheckins.length >= 8;
      },
      badgeData: {
        name: 'Mexican Foodie',
        description: 'Tried 8 Mexican dishes',
        image: '/badges/foodie-8.png',
        icon: '🌮',
        category: 'challenges',
        xpReward: 600,
      },
    },
    {
      id: 'festivals_3',
      name: 'Festival Goer',
      description: 'Attend 3 Mexican festivals',
      category: 'challenges',
      condition: (user, checkins, challenges) => {
        const festivalCheckins = checkins.filter(
          (c: any) => c.challenge?.category === 'festivals',
        );
        return festivalCheckins.length >= 3;
      },
      badgeData: {
        name: 'Festival Goer',
        description: 'Attended 3 Mexican festivals',
        image: '/badges/festivals-3.png',
        icon: '🎭',
        category: 'challenges',
        xpReward: 700,
      },
    },
  ];

  // 15 Check-in Levels
  private readonly checkinLevels: BadgeTrigger[] = [
    {
      id: 'checkin_1',
      name: 'First Steps',
      description: '1 check-in',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 1,
      badgeData: {
        name: 'First Steps',
        description: '1 check-in completed',
        image: '/badges/checkin-1.png',
        icon: '👣',
        category: 'checkins',
        xpReward: 50,
      },
    },
    {
      id: 'checkin_5',
      name: 'Explorer',
      description: '5 check-ins',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 5,
      badgeData: {
        name: 'Explorer',
        description: '5 check-ins completed',
        image: '/badges/checkin-5.png',
        icon: '🗺️',
        category: 'checkins',
        xpReward: 100,
      },
    },
    {
      id: 'checkin_10',
      name: 'Traveler Bronze',
      description: '10 check-ins',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 10,
      badgeData: {
        name: 'Traveler Bronze',
        description: '10 check-ins completed',
        image: '/badges/checkin-10.png',
        icon: '🥉',
        category: 'checkins',
        xpReward: 200,
      },
    },
    {
      id: 'checkin_25',
      name: 'Traveler Silver',
      description: '25 check-ins',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 25,
      badgeData: {
        name: 'Traveler Silver',
        description: '25 check-ins completed',
        image: '/badges/checkin-25.png',
        icon: '🥈',
        category: 'checkins',
        xpReward: 500,
      },
    },
    {
      id: 'checkin_50',
      name: 'Traveler Gold',
      description: '50 check-ins',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 50,
      badgeData: {
        name: 'Traveler Gold',
        description: '50 check-ins completed',
        image: '/badges/checkin-50.png',
        icon: '🥇',
        category: 'checkins',
        xpReward: 1000,
      },
    },
    {
      id: 'checkin_100',
      name: 'Master Traveler',
      description: '100 check-ins',
      category: 'checkins',
      condition: (user, checkins) => checkins.length >= 100,
      badgeData: {
        name: 'Master Traveler',
        description: '100 check-ins completed',
        image: '/badges/checkin-100.png',
        icon: '👑',
        category: 'checkins',
        xpReward: 2000,
      },
    },
  ];

  // 11 Challenge Completion Levels
  private readonly challengeLevels: BadgeTrigger[] = [
    {
      id: 'challenge_1',
      name: 'First Challenge',
      description: '1 challenge completed',
      category: 'challenges',
      condition: (user, checkins, challenges) =>
        this.getCompletedChallenges(checkins).length >= 1,
      badgeData: {
        name: 'First Challenge',
        description: '1 challenge completed',
        image: '/badges/challenge-1.png',
        icon: '🎯',
        category: 'challenges',
        xpReward: 100,
      },
    },
    {
      id: 'challenge_5',
      name: 'Challenge Seeker',
      description: '5 challenges completed',
      category: 'challenges',
      condition: (user, checkins, challenges) =>
        this.getCompletedChallenges(checkins).length >= 5,
      badgeData: {
        name: 'Challenge Seeker',
        description: '5 challenges completed',
        image: '/badges/challenge-5.png',
        icon: '🏆',
        category: 'challenges',
        xpReward: 300,
      },
    },
    {
      id: 'challenge_10',
      name: 'Challenge Master',
      description: '10 challenges completed',
      category: 'challenges',
      condition: (user, checkins, challenges) =>
        this.getCompletedChallenges(checkins).length >= 10,
      badgeData: {
        name: 'Challenge Master',
        description: '10 challenges completed',
        image: '/badges/challenge-10.png',
        icon: '🏅',
        category: 'challenges',
        xpReward: 600,
      },
    },
    {
      id: 'challenge_25',
      name: 'Challenge Legend',
      description: '25 challenges completed',
      category: 'challenges',
      condition: (user, checkins, challenges) =>
        this.getCompletedChallenges(checkins).length >= 25,
      badgeData: {
        name: 'Challenge Legend',
        description: '25 challenges completed',
        image: '/badges/challenge-25.png',
        icon: '👑',
        category: 'challenges',
        xpReward: 1500,
      },
    },
  ];

  // Transport Type Badges
  private readonly transportBadges: BadgeTrigger[] = [
    {
      id: 'transport_motorcycle',
      name: 'Motorcycle Rider',
      description: 'Use motorcycle for 10 check-ins',
      category: 'transport',
      condition: (user, checkins) =>
        checkins.filter((c) => c.transportMode === 'motorcycle').length >= 10,
      badgeData: {
        name: 'Motorcycle Rider',
        description: '10 motorcycle check-ins',
        image: '/badges/motorcycle.png',
        icon: '🏍️',
        category: 'transport',
        xpReward: 400,
      },
    },
    {
      id: 'transport_bike',
      name: 'Cyclist',
      description: 'Use bike for 10 check-ins',
      category: 'transport',
      condition: (user, checkins) =>
        checkins.filter((c) => c.transportMode === 'bike').length >= 10,
      badgeData: {
        name: 'Cyclist',
        description: '10 bike check-ins',
        image: '/badges/bike.png',
        icon: '🚴',
        category: 'transport',
        xpReward: 300,
      },
    },
    {
      id: 'transport_foot',
      name: 'Walker',
      description: 'Walk for 10 check-ins',
      category: 'transport',
      condition: (user, checkins) =>
        checkins.filter((c) => c.transportMode === 'foot').length >= 10,
      badgeData: {
        name: 'Walker',
        description: '10 walking check-ins',
        image: '/badges/foot.png',
        icon: '🚶',
        category: 'transport',
        xpReward: 200,
      },
    },
    {
      id: 'transport_rv',
      name: 'RV Explorer',
      description: 'Use RV for 5 check-ins',
      category: 'transport',
      condition: (user, checkins) =>
        checkins.filter((c) => c.transportMode === 'rv').length >= 5,
      badgeData: {
        name: 'RV Explorer',
        description: '5 RV check-ins',
        image: '/badges/rv.png',
        icon: '🚐',
        category: 'transport',
        xpReward: 500,
      },
    },
  ];

  // State Badges
  private readonly stateBadges: BadgeTrigger[] = [
    {
      id: 'state_yucatan',
      name: 'Yucatán Explorer',
      description: 'Visit 3 places in Yucatán',
      category: 'states',
      condition: (user, checkins) =>
        this.getStateCheckins(checkins, 'Yucatán').length >= 3,
      badgeData: {
        name: 'Yucatán Explorer',
        description: '3 places in Yucatán',
        image: '/badges/yucatan.png',
        icon: '🏛️',
        category: 'states',
        xpReward: 400,
      },
    },
    {
      id: 'state_quintana_roo',
      name: 'Quintana Roo Explorer',
      description: 'Visit 3 places in Quintana Roo',
      category: 'states',
      condition: (user, checkins) =>
        this.getStateCheckins(checkins, 'Quintana Roo').length >= 3,
      badgeData: {
        name: 'Quintana Roo Explorer',
        description: '3 places in Quintana Roo',
        image: '/badges/quintana-roo.png',
        icon: '🏖️',
        category: 'states',
        xpReward: 400,
      },
    },
    {
      id: 'state_oaxaca',
      name: 'Oaxaca Explorer',
      description: 'Visit 3 places in Oaxaca',
      category: 'states',
      condition: (user, checkins) =>
        this.getStateCheckins(checkins, 'Oaxaca').length >= 3,
      badgeData: {
        name: 'Oaxaca Explorer',
        description: '3 places in Oaxaca',
        image: '/badges/oaxaca.png',
        icon: '🎭',
        category: 'states',
        xpReward: 400,
      },
    },
  ];

  private getCompletedChallenges(checkins: any[]): Challenge[] {
    const challengeIds = [...new Set(checkins.map((c) => c.challengeId))];
    return challengeIds
      .map((id) => checkins.find((c) => c.challengeId === id)?.challenge)
      .filter(Boolean) as Challenge[];
  }

  private getStateCheckins(checkins: any[], state: string): any[] {
    return checkins.filter((c) => c.location?.state === state);
  }

  async checkAndAssignBadges(userId: number): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        checkins: {
          include: {
            challenge: true,
            location: true,
          },
        },
      },
    });

    if (!user) return;

    const allTriggers = [
      ...this.challengeBadges,
      ...this.checkinLevels,
      ...this.challengeLevels,
      ...this.transportBadges,
      ...this.stateBadges,
    ];

    const existingBadges = await this.prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
    });

    const existingBadgeIds = existingBadges
      .map((ub) => ub.badge?.name)
      .filter(Boolean);

    for (const trigger of allTriggers) {
      if (existingBadgeIds.includes(trigger.badgeData.name)) continue;

      if (trigger.condition(user, user.checkins, [])) {
        await this.createAndAssignBadge(userId, trigger.badgeData);
      }
    }
  }

  private async createAndAssignBadge(
    userId: number,
    badgeData: any,
  ): Promise<void> {
    // Check if badge exists
    let badge = await this.prisma.badge.findFirst({
      where: { name: badgeData.name },
    });

    // Create badge if it doesn't exist
    if (!badge) {
      badge = await this.prisma.badge.create({
        data: badgeData,
      });
    }

    // Assign badge to user
    await this.prisma.userBadge.create({
      data: {
        userId,
        badgeId: badge.id,
        earnedAt: new Date(),
      },
    });

    // Update user XP
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: {
          increment: badgeData.xpReward,
        },
      },
    });

    // Send notification
    await this.prisma.notification.create({
      data: {
        userId,
        type: 'badge_earned',
        title: 'New Badge Earned!',
        message: `Congratulations! You earned the "${badgeData.name}" badge.`,
        data: JSON.stringify({ badgeId: badge.id }),
      },
    });

    // Send badge earned email
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (user) {
        await this.mailService.sendBadgeEarnedEmail(
          user.email,
          user.name,
          badgeData.name,
          badgeData.description,
          badgeData.xpReward,
        );
      }
    } catch (error) {
      console.error('Failed to send badge earned email:', error);
    }
  }
}

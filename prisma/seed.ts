import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mil-mexicos.com' },
    update: {},
    create: {
      email: 'admin@mil-mexicos.com',
      name: 'Admin User',
      password: hashedPassword,
      subscriptionTier: 'tier2',
      isVerified: true,
      totalXp: 10000,
      level: 10,
      totalDistance: 5000,
      totalCheckins: 50,
      totalChallenges: 25,
      location: 'Mexico City',
    },
  });

  // Create test user
  const testUser = await prisma.user.upsert({
    where: { email: 'test@mil-mexicos.com' },
    update: {},
    create: {
      email: 'test@mil-mexicos.com',
      name: 'Test User',
      password: hashedPassword,
      subscriptionTier: 'tier1',
      isVerified: true,
      totalXp: 2500,
      level: 3,
      totalDistance: 1200,
      totalCheckins: 12,
      totalChallenges: 8,
      location: 'Guadalajara',
    },
  });

  // Create sample locations (Pueblos Mágicos)
  const locations = [
    {
      name: 'San Miguel de Allende',
      description: 'Una de las ciudades coloniales más hermosas de México',
      latitude: new Decimal(20.9141),
      longitude: new Decimal(-100.7456),
      city: 'San Miguel de Allende',
      state: 'Guanajuato',
      country: 'Mexico',
      category: 'Pueblo Mágico',
      isMagicalTown: true,
    },
    {
      name: 'Tequila',
      description: 'Cuna del tequila, bebida nacional de México',
      latitude: new Decimal(20.8833),
      longitude: new Decimal(-103.8333),
      city: 'Tequila',
      state: 'Jalisco',
      country: 'Mexico',
      category: 'Pueblo Mágico',
      isMagicalTown: true,
    },
    {
      name: 'Taxco',
      description: 'Ciudad de la plata y la arquitectura colonial',
      latitude: new Decimal(18.5569),
      longitude: new Decimal(-99.6042),
      city: 'Taxco',
      state: 'Guerrero',
      country: 'Mexico',
      category: 'Pueblo Mágico',
      isMagicalTown: true,
    },
  ];

  for (const locationData of locations) {
    await prisma.location.upsert({
      where: {
        name_city: {
          name: locationData.name,
          city: locationData.city,
        },
      },
      update: {},
      create: locationData,
    });
  }

  // Create sample challenges
  const challenges = [
    {
      title: 'Explorador de Pueblos Mágicos',
      description:
        'Visita al menos 5 Pueblos Mágicos de México y comparte tu experiencia',
      difficulty: 'medium',
      category: 'Pueblos Mágicos',
      subcategory: 'Exploración',
      xpReward: 500,
      isGeolocated: true,
      validationRadius: 200,
      access: 'public',
      createdById: adminUser.id,
    },
    {
      title: 'Degustador de Tequila',
      description: 'Visita la ciudad de Tequila y prueba el tequila auténtico',
      difficulty: 'easy',
      category: 'Gastronomía',
      subcategory: 'Bebidas',
      xpReward: 200,
      isGeolocated: true,
      validationRadius: 100,
      access: 'tier1',
      createdById: adminUser.id,
    },
    {
      title: 'Fotógrafo de Arquitectura',
      description: 'Toma fotos de la arquitectura colonial en Taxco',
      difficulty: 'easy',
      category: 'Arte y Cultura',
      subcategory: 'Fotografía',
      xpReward: 150,
      isGeolocated: true,
      validationRadius: 150,
      access: 'public',
      createdById: adminUser.id,
    },
  ];

  for (const challengeData of challenges) {
    await prisma.challenge.create({
      data: challengeData,
    });
  }

  // Create sample badges
  const badges = [
    {
      name: 'Primer Checkin',
      description: 'Completa tu primer checkin',
      image: 'https://example.com/badges/first-checkin.png',
      category: 'milestone',
      criteria: JSON.stringify({ type: 'checkins', count: 1 }),
      xpReward: 50,
    },
    {
      name: 'Explorador Novato',
      description: 'Completa 5 checkins',
      image: 'https://example.com/badges/novice-explorer.png',
      category: 'milestone',
      criteria: JSON.stringify({ type: 'checkins', count: 5 }),
      xpReward: 100,
    },
    {
      name: 'Viajero Experto',
      description: 'Completa 25 checkins',
      image: 'https://example.com/badges/expert-traveler.png',
      category: 'milestone',
      criteria: JSON.stringify({ type: 'checkins', count: 25 }),
      xpReward: 500,
    },
    {
      name: 'Amante de los Pueblos Mágicos',
      description: 'Completa el desafío de Pueblos Mágicos',
      image: 'https://example.com/badges/magical-towns-lover.png',
      category: 'challenge',
      criteria: JSON.stringify({
        type: 'challenge',
        challengeName: 'Explorador de Pueblos Mágicos',
      }),
      xpReward: 200,
    },
  ];

  for (const badgeData of badges) {
    await prisma.badge.create({
      data: badgeData,
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('👤 Admin user created:', adminUser.email);
  console.log('👤 Test user created:', testUser.email);
  console.log('📍 Locations created:', locations.length);
  console.log('🎯 Challenges created:', challenges.length);
  console.log('🏆 Badges created:', badges.length);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

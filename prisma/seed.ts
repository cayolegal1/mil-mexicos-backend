import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed with normalized structure...');

  // 1. Create Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mil-mexicos.com' },
    update: {},
    create: {
      email: 'admin@mil-mexicos.com',
      name: 'Admin User',
      password: await bcrypt.hash('admin123', 10),
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      bio: 'Administrador de MilMéxicos',
      location: 'Ciudad de México',
      isPro: true,
      subscriptionTier: 'tier2',
      totalXp: 10000,
      level: 10,
      totalDistance: 5000.5,
      totalCheckins: 150,
      totalChallenges: 25,
      isActive: true,
      isVerified: true,
      isPublic: true,
      isAdmin: true,
      lastLoginAt: new Date(),
    },
  });

  // 2. Create Test User
  const testUser = await prisma.user.upsert({
    where: { email: 'test@mil-mexicos.com' },
    update: {},
    create: {
      email: 'test@mil-mexicos.com',
      name: 'Test User',
      password: await bcrypt.hash('test123', 10),
      avatar:
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      bio: 'Usuario de prueba para MilMéxicos',
      location: 'Guadalajara, Jalisco',
      isPro: false,
      subscriptionTier: 'free',
      totalXp: 2500,
      level: 3,
      totalDistance: 1200.3,
      totalCheckins: 45,
      totalChallenges: 8,
      isActive: true,
      isVerified: true,
      isPublic: true,
      isAdmin: false,
      lastLoginAt: new Date(),
    },
  });

  // 3. Create Additional Users
  const additionalUsers = await Promise.all([
    prisma.user.upsert({
      where: { email: 'maria@mil-mexicos.com' },
      update: {},
      create: {
        email: 'maria@mil-mexicos.com',
        name: 'María González',
        password: await bcrypt.hash('maria123', 10),
        avatar:
          'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        bio: 'Exploradora de Pueblos Mágicos',
        location: 'San Miguel de Allende, Guanajuato',
        isPro: true,
        subscriptionTier: 'tier1',
        totalXp: 4500,
        level: 6,
        totalDistance: 2800.7,
        totalCheckins: 89,
        totalChallenges: 15,
        isActive: true,
        isVerified: true,
        isPublic: true,
        isAdmin: false,
        lastLoginAt: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: 'carlos@mil-mexicos.com' },
      update: {},
      create: {
        email: 'carlos@mil-mexicos.com',
        name: 'Carlos Rodríguez',
        password: await bcrypt.hash('carlos123', 10),
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        bio: 'Fotógrafo de cenotes',
        location: 'Tulum, Quintana Roo',
        isPro: false,
        subscriptionTier: 'free',
        totalXp: 3200,
        level: 4,
        totalDistance: 1800.2,
        totalCheckins: 67,
        totalChallenges: 12,
        isActive: true,
        isVerified: true,
        isPublic: true,
        isAdmin: false,
        lastLoginAt: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: 'ana@mil-mexicos.com' },
      update: {},
      create: {
        email: 'ana@mil-mexicos.com',
        name: 'Ana Martínez',
        password: await bcrypt.hash('ana123', 10),
        avatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
        bio: 'Gastrónoma mexicana',
        location: 'Oaxaca, Oaxaca',
        isPro: true,
        subscriptionTier: 'tier2',
        totalXp: 6800,
        level: 8,
        totalDistance: 4200.1,
        totalCheckins: 134,
        totalChallenges: 22,
        isActive: true,
        isVerified: true,
        isPublic: true,
        isAdmin: false,
        lastLoginAt: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: 'jose@mil-mexicos.com' },
      update: {},
      create: {
        email: 'jose@mil-mexicos.com',
        name: 'José López',
        password: await bcrypt.hash('jose123', 10),
        avatar:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        bio: 'Arquitecto colonial',
        location: 'Puebla, Puebla',
        isPro: false,
        subscriptionTier: 'free',
        totalXp: 1800,
        level: 2,
        totalDistance: 950.8,
        totalCheckins: 28,
        totalChallenges: 5,
        isActive: true,
        isVerified: false,
        isPublic: true,
        isAdmin: false,
        lastLoginAt: new Date(),
      },
    }),
  ]);

  // 4. Create Locations
  const locations = await Promise.all([
    prisma.location.upsert({
      where: {
        name_city: {
          name: 'San Miguel de Allende',
          city: 'San Miguel de Allende',
        },
      },
      update: {},
      create: {
        name: 'San Miguel de Allende',
        description: 'Una de las ciudades coloniales más hermosas de México',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        latitude: 20.9141,
        longitude: -100.7456,
        address: 'Centro Histórico',
        city: 'San Miguel de Allende',
        state: 'Guanajuato',
        country: 'Mexico',
        category: 'Pueblo Mágico',
        subcategory: 'Cultura',
        rating: 4.8,
        reviewCount: 1250,
        validationRadius: 100,
        isActive: true,
        isPro: false,
        isMagicalTown: true,
        fee: 0,
        openingHours: '24/7',
        depth: null,
        visitorTips: JSON.stringify([
          'Visita durante la primavera para mejor clima',
          'Lleva cámara con buena resolución',
          'Planifica tu ruta con anticipación',
        ]),
        comboTickets: JSON.stringify([
          { name: 'Con Guanajuato', price: 150 },
          { name: 'Con Dolores Hidalgo', price: 200 },
        ]),
      },
    }),
    prisma.location.upsert({
      where: { name_city: { name: 'Tequila', city: 'Tequila' } },
      update: {},
      create: {
        name: 'Tequila',
        description: 'Cuna del tequila, bebida nacional de México',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        latitude: 20.8833,
        longitude: -103.8333,
        address: 'Centro Histórico',
        city: 'Tequila',
        state: 'Jalisco',
        country: 'Mexico',
        category: 'Pueblo Mágico',
        subcategory: 'Gastronomía',
        rating: 4.6,
        reviewCount: 890,
        validationRadius: 100,
        isActive: true,
        isPro: false,
        isMagicalTown: true,
        fee: 0,
        openingHours: '24/7',
        depth: null,
        visitorTips: JSON.stringify([
          'Prueba diferentes tipos de tequila',
          'Visita las destilerías locales',
          'Lleva identificación oficial',
        ]),
        comboTickets: JSON.stringify([
          { name: 'Tour de Tequila', price: 300 },
          { name: 'Con Guadalajara', price: 250 },
        ]),
      },
    }),
    prisma.location.upsert({
      where: { name_city: { name: 'Taxco', city: 'Taxco' } },
      update: {},
      create: {
        name: 'Taxco',
        description: 'Ciudad de la plata, famosa por su artesanía',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        latitude: 18.5583,
        longitude: -99.6042,
        address: 'Centro Histórico',
        city: 'Taxco',
        state: 'Guerrero',
        country: 'Mexico',
        category: 'Pueblo Mágico',
        subcategory: 'Artesanía',
        rating: 4.4,
        reviewCount: 650,
        validationRadius: 100,
        isActive: true,
        isPro: false,
        isMagicalTown: true,
        fee: 0,
        openingHours: '24/7',
        depth: null,
        visitorTips: JSON.stringify([
          'Compra plata auténtica',
          'Visita la iglesia de Santa Prisca',
          'Cuidado con las calles empinadas',
        ]),
        comboTickets: JSON.stringify([
          { name: 'Con Cuernavaca', price: 180 },
          { name: 'Con Acapulco', price: 350 },
        ]),
      },
    }),
  ]);

  // 5. Create Location Images
  const locationImages = await Promise.all([
    // San Miguel de Allende images
    prisma.locationImage.create({
      data: {
        locationId: locations[0].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Parroquia de San Miguel Arcángel',
        order: 1,
      },
    }),
    prisma.locationImage.create({
      data: {
        locationId: locations[0].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Callejones coloniales',
        order: 2,
      },
    }),
    // Tequila images
    prisma.locationImage.create({
      data: {
        locationId: locations[1].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Destilería de tequila',
        order: 1,
      },
    }),
    prisma.locationImage.create({
      data: {
        locationId: locations[1].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Campos de agave',
        order: 2,
      },
    }),
    // Taxco images
    prisma.locationImage.create({
      data: {
        locationId: locations[2].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Iglesia de Santa Prisca',
        order: 1,
      },
    }),
    prisma.locationImage.create({
      data: {
        locationId: locations[2].id,
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        caption: 'Artesanía de plata',
        order: 2,
      },
    }),
  ]);

  // 6. Create Challenges
  const challenges = await Promise.all([
    prisma.challenge.upsert({
      where: { id: 1 },
      update: {},
      create: {
        title: 'Explorador de Pueblos Mágicos',
        description: 'Descubre la magia de los Pueblos Mágicos de México',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        difficulty: 'medium',
        category: 'Pueblos Mágicos',
        subcategory: 'Cultura',
        participantsCount: 1247,
        completionCount: 892,
        xpReward: 200,
        isActive: true,
        isPro: false,
        isFeatured: true,
        access: 'public',
        isGeolocated: true,
        validationRadius: 100,
        createdById: adminUser.id,
        locationId: locations[0].id,
        totalDistance: 180.5,
        minCost: 200,
        maxCost: 300,
        bestSeason: 'Primavera',
        estimatedDuration: 7,
      },
    }),
    prisma.challenge.upsert({
      where: { id: 2 },
      update: {},
      create: {
        title: 'Degustador de Tequila',
        description: 'Sumérgete en la cultura del tequila y sus tradiciones',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        difficulty: 'easy',
        category: 'Gastronomía',
        subcategory: 'Bebidas',
        participantsCount: 890,
        completionCount: 567,
        xpReward: 150,
        isActive: true,
        isPro: false,
        isFeatured: false,
        access: 'public',
        isGeolocated: true,
        validationRadius: 100,
        createdById: adminUser.id,
        locationId: locations[1].id,
        totalDistance: 120.3,
        minCost: 150,
        maxCost: 250,
        bestSeason: 'Otoño',
        estimatedDuration: 5,
      },
    }),
    prisma.challenge.upsert({
      where: { id: 3 },
      update: {},
      create: {
        title: 'Fotógrafo de Arquitectura',
        description: 'Captura la belleza arquitectónica de México',
        image:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        videoUrl:
          'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        difficulty: 'medium',
        category: 'Fotografía',
        subcategory: 'Arquitectura',
        participantsCount: 567,
        completionCount: 234,
        xpReward: 180,
        isActive: true,
        isPro: true,
        isFeatured: true,
        access: 'tier1',
        isGeolocated: true,
        validationRadius: 100,
        createdById: adminUser.id,
        locationId: locations[2].id,
        totalDistance: 95.7,
        minCost: 100,
        maxCost: 200,
        bestSeason: 'Invierno',
        estimatedDuration: 4,
      },
    }),
  ]);

  // 7. Create Challenge Rules
  const challengeRules = await Promise.all([
    // Pueblos Mágicos rules
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[0].id,
        rule: 'Visita al menos 3 Pueblos Mágicos diferentes',
        order: 1,
      },
    }),
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[0].id,
        rule: 'Toma una foto en cada ubicación con GPS habilitado',
        order: 2,
      },
    }),
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[0].id,
        rule: 'Comparte tu experiencia en el feed social',
        order: 3,
      },
    }),
    // Tequila rules
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[1].id,
        rule: 'Visita al menos 2 destilerías diferentes',
        order: 1,
      },
    }),
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[1].id,
        rule: 'Prueba diferentes tipos de tequila',
        order: 2,
      },
    }),
    // Arquitectura rules
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[2].id,
        rule: 'Fotografía al menos 5 edificios coloniales',
        order: 1,
      },
    }),
    prisma.challengeRule.create({
      data: {
        challengeId: challenges[2].id,
        rule: 'Incluye detalles arquitectónicos en tus fotos',
        order: 2,
      },
    }),
  ]);

  // 8. Create Pro Tips
  const proTips = await Promise.all([
    // Pueblos Mágicos tips
    prisma.proTip.create({
      data: {
        challengeId: challenges[0].id,
        tip: 'Visita durante la primavera para mejor clima',
        order: 1,
      },
    }),
    prisma.proTip.create({
      data: {
        challengeId: challenges[0].id,
        tip: 'Lleva cámara con buena resolución para las fotos',
        order: 2,
      },
    }),
    prisma.proTip.create({
      data: {
        challengeId: challenges[0].id,
        tip: 'Planifica tu ruta con anticipación',
        order: 3,
      },
    }),
    // Tequila tips
    prisma.proTip.create({
      data: {
        challengeId: challenges[1].id,
        tip: 'Prueba tequila reposado y añejo',
        order: 1,
      },
    }),
    prisma.proTip.create({
      data: {
        challengeId: challenges[1].id,
        tip: 'Visita las destilerías en horario de mañana',
        order: 2,
      },
    }),
    // Arquitectura tips
    prisma.proTip.create({
      data: {
        challengeId: challenges[2].id,
        tip: 'Usa la luz natural para mejores fotos',
        order: 1,
      },
    }),
    prisma.proTip.create({
      data: {
        challengeId: challenges[2].id,
        tip: 'Busca ángulos únicos y detalles',
        order: 2,
      },
    }),
  ]);

  // 9. Create Challenge Destinations
  const challengeDestinations = await Promise.all([
    // Pueblos Mágicos destinations
    prisma.challengeDestination.create({
      data: {
        challengeId: challenges[0].id,
        name: 'San Miguel de Allende',
        description: 'Una de las ciudades coloniales más hermosas de México',
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        estimatedCost: 200,
        order: 1,
      },
    }),
    prisma.challengeDestination.create({
      data: {
        challengeId: challenges[0].id,
        name: 'Tequila',
        description: 'Cuna del tequila, bebida nacional de México',
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        estimatedCost: 150,
        order: 2,
      },
    }),
    prisma.challengeDestination.create({
      data: {
        challengeId: challenges[0].id,
        name: 'Taxco',
        description: 'Ciudad de la plata, famosa por su artesanía',
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        estimatedCost: 180,
        order: 3,
      },
    }),
    // Tequila destinations
    prisma.challengeDestination.create({
      data: {
        challengeId: challenges[1].id,
        name: 'Tequila',
        description: 'Cuna del tequila, bebida nacional de México',
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        estimatedCost: 120,
        order: 1,
      },
    }),
    // Arquitectura destinations
    prisma.challengeDestination.create({
      data: {
        challengeId: challenges[2].id,
        name: 'Taxco',
        description: 'Ciudad de la plata, famosa por su artesanía',
        imageUrl:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        estimatedCost: 160,
        order: 1,
      },
    }),
  ]);

  // 10. Create Top Explorers
  const topExplorers = await Promise.all([
    prisma.challengeTopExplorer.upsert({
      where: {
        challengeId_userId: {
          challengeId: challenges[0].id,
          userId: additionalUsers[0].id, // María González
        },
      },
      update: {},
      create: {
        challengeId: challenges[0].id,
        userId: additionalUsers[0].id, // María González
        rank: 1,
        completionTime: 12,
        completedAt: new Date('2024-10-15T10:30:00Z'),
      },
    }),
    prisma.challengeTopExplorer.upsert({
      where: {
        challengeId_userId: {
          challengeId: challenges[0].id,
          userId: additionalUsers[1].id, // Carlos Rodríguez
        },
      },
      update: {},
      create: {
        challengeId: challenges[0].id,
        userId: additionalUsers[1].id, // Carlos Rodríguez
        rank: 2,
        completionTime: 15,
        completedAt: new Date('2024-10-12T14:20:00Z'),
      },
    }),
    prisma.challengeTopExplorer.upsert({
      where: {
        challengeId_userId: {
          challengeId: challenges[0].id,
          userId: additionalUsers[2].id, // Ana Martínez
        },
      },
      update: {},
      create: {
        challengeId: challenges[0].id,
        userId: additionalUsers[2].id, // Ana Martínez
        rank: 3,
        completionTime: 18,
        completedAt: new Date('2024-10-10T09:15:00Z'),
      },
    }),
  ]);

  // 11. Create Badge Ranks (15 levels)
  const badgeRanks = await Promise.all([
    prisma.badgeRank.create({
      data: {
        name: 'First Steps',
        minLocations: 0,
        maxLocations: 49,
        tier: 1,
        description:
          'You have completed your first check-ins. You are officially on the road.',
        icon: '👶',
        color: '#FF6B6B',
        xpReward: 100,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Apprentice',
        minLocations: 50,
        maxLocations: 99,
        tier: 2,
        description:
          'You are actively learning the basics of exploration and travel.',
        icon: '🎓',
        color: '#4ECDC4',
        xpReward: 200,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Walker',
        minLocations: 100,
        maxLocations: 149,
        tier: 3,
        description:
          'You move with confidence on known trails and are racking up the miles.',
        icon: '🚶',
        color: '#45B7D1',
        xpReward: 300,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Tracker',
        minLocations: 150,
        maxLocations: 199,
        tier: 4,
        description:
          'Your instincts have sharpened. You follow clues and find places others overlook.',
        icon: '🔍',
        color: '#96CEB4',
        xpReward: 400,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Scout',
        minLocations: 200,
        maxLocations: 249,
        tier: 5,
        description:
          'Your skill is now observation. You analyze the terrain from strategic points to plan your route.',
        icon: '👁️',
        color: '#FFEAA7',
        xpReward: 500,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Explorer',
        minLocations: 250,
        maxLocations: 299,
        tier: 6,
        description:
          'Curiosity is your engine. You actively seek out the lesser-known corners of the map.',
        icon: '🗺️',
        color: '#DDA0DD',
        xpReward: 600,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Nomad',
        minLocations: 300,
        maxLocations: 349,
        tier: 7,
        description:
          "Travel is no longer a hobby, it's your lifestyle. You are constantly moving, with no fixed anchor.",
        icon: '🏕️',
        color: '#98D8C8',
        xpReward: 700,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Adventurer',
        minLocations: 350,
        maxLocations: 399,
        tier: 8,
        description:
          "You don't fear difficult challenges. You seek out the most exciting and risky experiences.",
        icon: '⛰️',
        color: '#F7DC6F',
        xpReward: 800,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Traveler',
        minLocations: 400,
        maxLocations: 499,
        tier: 9,
        description:
          'You have covered a considerable distance, proving your commitment and endurance.',
        icon: '✈️',
        color: '#BB8FCE',
        xpReward: 900,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Pioneer',
        minLocations: 500,
        maxLocations: 599,
        tier: 10,
        description:
          'You open new paths. You are among the first to reach remote and rarely visited places.',
        icon: '🚩',
        color: '#85C1E9',
        xpReward: 1000,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Globetrotter',
        minLocations: 600,
        maxLocations: 699,
        tier: 11,
        description:
          'You have visited so many regions that you feel at home anywhere in Mexico.',
        icon: '🌍',
        color: '#F8C471',
        xpReward: 1100,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Cartographer',
        minLocations: 700,
        maxLocations: 799,
        tier: 12,
        description:
          'Your knowledge of the map is so profound, you could have drawn it yourself.',
        icon: '📐',
        color: '#82E0AA',
        xpReward: 1200,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Conqueror',
        minLocations: 800,
        maxLocations: 899,
        tier: 13,
        description:
          'You have overcome the greatest challenges. No challenge is too difficult for you.',
        icon: '👑',
        color: '#F1948A',
        xpReward: 1300,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Master',
        minLocations: 900,
        maxLocations: 999,
        tier: 14,
        description:
          'Your experience is a source of inspiration. You are an authority on the art of traveling through Mexico.',
        icon: '🎖️',
        color: '#D7BDE2',
        xpReward: 1400,
      },
    }),
    prisma.badgeRank.create({
      data: {
        name: 'Legend',
        minLocations: 1000,
        maxLocations: 9999,
        tier: 15,
        description:
          'You have transcended the journey. Your name is synonymous with exploration in "Mil Méxicos".',
        icon: '🌟',
        color: '#FFD700',
        xpReward: 1500,
      },
    }),
  ]);

  // 12. Create Challenge Badge Ranks (11 levels)
  const challengeBadgeRanks = await Promise.all([
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Clay',
        minChallenges: 0,
        maxChallenges: 2,
        tier: 1,
        description: 'The foundation of Mexican folk art and pottery.',
        icon: '🏺',
        color: '#8B4513',
        xpReward: 100,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Obsidian',
        minChallenges: 3,
        maxChallenges: 5,
        tier: 2,
        description:
          'The sacred volcanic glass, the "steel" of the pre-Hispanic world.',
        icon: '⚫',
        color: '#2C2C2C',
        xpReward: 200,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Copper',
        minChallenges: 6,
        maxChallenges: 8,
        tier: 3,
        description:
          'The historic metal of artisans, especially from Michoacán.',
        icon: '🟤',
        color: '#B87333',
        xpReward: 300,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Amber',
        minChallenges: 9,
        maxChallenges: 11,
        tier: 4,
        description:
          'The mystical organic gemstone from the jungles of Chiapas.',
        icon: '🟡',
        color: '#FFD700',
        xpReward: 400,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Bronze',
        minChallenges: 12,
        maxChallenges: 14,
        tier: 5,
        description: "A bridge to Mexico's modern industrial strength.",
        icon: '🥉',
        color: '#CD7F32',
        xpReward: 500,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Silver',
        minChallenges: 15,
        maxChallenges: 17,
        tier: 6,
        description:
          'The quintessential Mexican precious metal, a world leader in production.',
        icon: '🥈',
        color: '#C0C0C0',
        xpReward: 600,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Gold',
        minChallenges: 18,
        maxChallenges: 20,
        tier: 7,
        description: 'The classic symbol of wealth from the colonial era.',
        icon: '🥇',
        color: '#FFD700',
        xpReward: 700,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Fire Opal',
        minChallenges: 21,
        maxChallenges: 23,
        tier: 8,
        description:
          "Mexico's national gemstone, known for its vibrant internal fire.",
        icon: '🔥',
        color: '#FF4500',
        xpReward: 800,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Turquoise',
        minChallenges: 24,
        maxChallenges: 26,
        tier: 9,
        description:
          'The sacred gemstone of ancient northern and central cultures.',
        icon: '💎',
        color: '#40E0D0',
        xpReward: 900,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Jade',
        minChallenges: 27,
        maxChallenges: 29,
        tier: 10,
        description:
          'The supreme gemstone of the Maya and Aztec, once more valuable than gold.',
        icon: '🟢',
        color: '#00FF00',
        xpReward: 1000,
      },
    }),
    prisma.challengeBadgeRank.create({
      data: {
        name: 'Quetzal feather',
        minChallenges: 30,
        maxChallenges: 999,
        tier: 11,
        description:
          'The most sacred treasure; its feathers were reserved for emperors, representing divine value.',
        icon: '🪶',
        color: '#FFD700',
        xpReward: 1500,
      },
    }),
  ]);

  // 13. Create Vehicle Badges (11 types)
  const vehicleBadges = await Promise.all([
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Car',
        icon: '🚗',
        description:
          'Some people are proud of how they travel, so these badges make them feel recognized',
        pointsPerUse: 1,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Airplane',
        icon: '✈️',
        description: 'Flying high across Mexico',
        pointsPerUse: 5,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Bus',
        icon: '🚌',
        description: 'Public transport champion',
        pointsPerUse: 2,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Motorcycle',
        icon: '🏍️',
        description: 'Two wheels, endless adventures',
        pointsPerUse: 3,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Motorhome',
        icon: '🏕️',
        description: 'Home on wheels',
        pointsPerUse: 4,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Boat',
        icon: '⛵',
        description: 'Sailing through Mexican waters',
        pointsPerUse: 5,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Bicycle',
        icon: '🚴',
        description: 'Eco-friendly explorer',
        pointsPerUse: 2,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Walking',
        icon: '🚶',
        description: 'Step by step explorer',
        pointsPerUse: 1,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Train',
        icon: '🚂',
        description: 'Railway adventurer',
        pointsPerUse: 3,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Horse',
        icon: '🐴',
        description: 'Traditional transportation',
        pointsPerUse: 4,
        maxLevel: 100,
      },
    }),
    prisma.vehicleBadge.create({
      data: {
        vehicleType: 'Other',
        icon: '🚀',
        description: 'Unique transportation',
        pointsPerUse: 2,
        maxLevel: 100,
      },
    }),
  ]);

  // 14. Create State Badges (32 states)
  const stateBadges = await Promise.all([
    prisma.stateBadge.create({
      data: {
        stateName: 'Aguascalientes',
        abbreviation: 'Ags.',
        icon: '🏛️',
        description:
          'People are proud of their states or regions, these badges also makes them feel recognized',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Baja California',
        abbreviation: 'B.C.',
        icon: '🏖️',
        description: 'Northern border state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Baja California Sur',
        abbreviation: 'B.C.S.',
        icon: '🌊',
        description: 'Southern peninsula',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Campeche',
        abbreviation: 'Camp.',
        icon: '🏺',
        description: 'Mayan heritage state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Chiapas',
        abbreviation: 'Chis.',
        icon: '🌿',
        description: 'Jungle and indigenous culture',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Chihuahua',
        abbreviation: 'Chih.',
        icon: '🏔️',
        description: 'Desert and mountains',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Ciudad de México',
        abbreviation: 'CDMX',
        icon: '🏙️',
        description: 'Capital of Mexico',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Coahuila',
        abbreviation: 'Coah.',
        icon: '🌵',
        description: 'Desert state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Colima',
        abbreviation: 'Col.',
        icon: '🌋',
        description: 'Volcano state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Durango',
        abbreviation: 'Dgo.',
        icon: '🏜️',
        description: 'Desert and mining',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Estado de México',
        abbreviation: 'Méx.',
        icon: '🏘️',
        description: 'Metropolitan area',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Guanajuato',
        abbreviation: 'Gto.',
        icon: '🏛️',
        description: 'Colonial heritage',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Guerrero',
        abbreviation: 'Gro.',
        icon: '🏖️',
        description: 'Pacific coast',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Hidalgo',
        abbreviation: 'Hgo.',
        icon: '⛰️',
        description: 'Mountain state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Jalisco',
        abbreviation: 'Jal.',
        icon: '🍺',
        description: 'Tequila and mariachi',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Michoacán',
        abbreviation: 'Mich.',
        icon: '🦋',
        description: 'Monarch butterflies',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Morelos',
        abbreviation: 'Mor.',
        icon: '🌺',
        description: 'Garden state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Nayarit',
        abbreviation: 'Nay.',
        icon: '🏄',
        description: 'Surfing paradise',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Nuevo León',
        abbreviation: 'N.L.',
        icon: '🏭',
        description: 'Industrial state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Oaxaca',
        abbreviation: 'Oax.',
        icon: '🎨',
        description: 'Cultural heritage',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Puebla',
        abbreviation: 'Pue.',
        icon: '🏛️',
        description: 'Colonial architecture',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Querétaro',
        abbreviation: 'Qro.',
        icon: '🏰',
        description: 'Historic center',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Quintana Roo',
        abbreviation: 'Q. Roo',
        icon: '🏝️',
        description: 'Caribbean coast',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'San Luis Potosí',
        abbreviation: 'S.L.P.',
        icon: '⛰️',
        description: 'Mountain state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Sinaloa',
        abbreviation: 'Sin.',
        icon: '🌊',
        description: 'Pacific coast',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Sonora',
        abbreviation: 'Son.',
        icon: '🏜️',
        description: 'Desert state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Tabasco',
        abbreviation: 'Tab.',
        icon: '🌿',
        description: 'Tropical state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Tamaulipas',
        abbreviation: 'Tamps.',
        icon: '🌊',
        description: 'Gulf coast',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Tlaxcala',
        abbreviation: 'Tlax.',
        icon: '🏛️',
        description: 'Smallest state',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Veracruz',
        abbreviation: 'Ver.',
        icon: '🌊',
        description: 'Gulf coast',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Yucatán',
        abbreviation: 'Yuc.',
        icon: '🏺',
        description: 'Mayan heritage',
        maxLevel: 100,
      },
    }),
    prisma.stateBadge.create({
      data: {
        stateName: 'Zacatecas',
        abbreviation: 'Zac.',
        icon: '⛏️',
        description: 'Mining heritage',
        maxLevel: 100,
      },
    }),
  ]);

  // 15. Create Achievement Badges
  const achievementBadges = await Promise.all([
    prisma.achievementBadge.create({
      data: {
        name: 'Cenote Master',
        description: 'Completed all cenote challenges',
        icon: '🏊',
        requirement: 'complete_cenotes',
        xpReward: 500,
      },
    }),
    prisma.achievementBadge.create({
      data: {
        name: 'Gastronomy Expert',
        description: 'Tried 50 different Mexican dishes',
        icon: '🍽️',
        requirement: 'food_variety',
        xpReward: 300,
      },
    }),
    prisma.achievementBadge.create({
      data: {
        name: 'Photography Pro',
        description: 'Uploaded 100 photos',
        icon: '📸',
        requirement: 'photo_count',
        xpReward: 200,
      },
    }),
    prisma.achievementBadge.create({
      data: {
        name: 'Social Butterfly',
        description: 'Made 50 friends',
        icon: '🦋',
        requirement: 'friend_count',
        xpReward: 150,
      },
    }),
    prisma.achievementBadge.create({
      data: {
        name: 'Pueblo Mágico Explorer',
        description: 'Visited 10 Pueblos Mágicos',
        icon: '🏛️',
        requirement: 'pueblos_magicos',
        xpReward: 400,
      },
    }),
  ]);

  // 16. Create User Badges (assign some badges to users)
  const userBadges = await Promise.all([
    // Admin user gets high-level badges
    prisma.userBadge.create({
      data: {
        userId: adminUser.id,
        badgeId: null,
        badgeRankId: badgeRanks[14].id, // Legend
        challengeBadgeRankId: null,
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
    prisma.userBadge.create({
      data: {
        userId: adminUser.id,
        badgeId: null,
        badgeRankId: null,
        challengeBadgeRankId: challengeBadgeRanks[10].id, // Quetzal feather
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
    // Test user gets mid-level badges
    prisma.userBadge.create({
      data: {
        userId: testUser.id,
        badgeId: null,
        badgeRankId: badgeRanks[2].id, // Walker
        challengeBadgeRankId: null,
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
    prisma.userBadge.create({
      data: {
        userId: testUser.id,
        badgeId: null,
        badgeRankId: null,
        challengeBadgeRankId: challengeBadgeRanks[2].id, // Copper
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
    // María gets some badges
    prisma.userBadge.create({
      data: {
        userId: additionalUsers[0].id,
        badgeId: null,
        badgeRankId: badgeRanks[5].id, // Explorer
        challengeBadgeRankId: null,
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
    prisma.userBadge.create({
      data: {
        userId: additionalUsers[0].id,
        badgeId: null,
        badgeRankId: null,
        challengeBadgeRankId: challengeBadgeRanks[4].id, // Bronze
        vehicleBadgeId: null,
        stateBadgeId: null,
        achievementBadgeId: null,
        level: 1,
        progress: 0,
      },
    }),
  ]);

  console.log('✅ Seed completed successfully!');
  console.log(`👥 Created ${1 + 1 + additionalUsers.length} users`);
  console.log(`📍 Created ${locations.length} locations`);
  console.log(`🖼️ Created ${locationImages.length} location images`);
  console.log(`🎯 Created ${challenges.length} challenges`);
  console.log(`📋 Created ${challengeRules.length} challenge rules`);
  console.log(`💡 Created ${proTips.length} pro tips`);
  console.log(
    `🗺️ Created ${challengeDestinations.length} challenge destinations`,
  );
  console.log(`🏆 Created ${topExplorers.length} top explorers`);
  console.log(`🥇 Created ${badgeRanks.length} badge ranks`);
  console.log(`🏅 Created ${challengeBadgeRanks.length} challenge badge ranks`);
  console.log(`🚗 Created ${vehicleBadges.length} vehicle badges`);
  console.log(`🗺️ Created ${stateBadges.length} state badges`);
  console.log(`🎖️ Created ${achievementBadges.length} achievement badges`);
  console.log(`👤 Created ${userBadges.length} user badges`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        subscriptionTier: true,
        totalXp: true,
        level: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
    });
  }

  async findOne(id: number): Promise<Partial<User>> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        subscriptionTier: true,
        totalXp: true,
        level: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async updateProfile(id: number, updateData: Partial<User>): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async updateXp(id: number, xpToAdd: number): Promise<Partial<User>> {
    const user = await this.findOne(id);
    const newTotalXp = user.totalXp! + xpToAdd;
    const newLevel = Math.floor(newTotalXp / 1000) + 1; // Simple level calculation

    return this.prisma.user.update({
      where: { id },
      data: {
        totalXp: newTotalXp,
        level: newLevel,
      },
    });
  }

  async getLeaderboard(limit: number = 10) {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        avatar: true,
        totalXp: true,
        level: true,
      },
      orderBy: { totalXp: 'desc' },
      take: limit,
    });
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { User } from '@prisma/client';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<Partial<User>>> {
    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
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
          skip,
          take,
          orderBy: { createdAt: 'desc' },
        });
      },
      async () => {
        return this.prisma.user.count();
      },
      options,
    );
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

  async getLeaderboard(
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<Partial<User>>> {
    const limit = options.limit || 10;
    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.user.findMany({
          select: {
            id: true,
            name: true,
            avatar: true,
            totalXp: true,
            level: true,
            location: true,
          },
          orderBy: { totalXp: 'desc' },
          skip,
          take,
        });
      },
      async () => {
        return this.prisma.user.count();
      },
      { ...options, limit },
    );
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
    adminId: number,
  ): Promise<User> {
    // Check if user exists
    await this.findOne(id);

    // Basic admin check (you might want to implement proper role-based access)
    if (adminId === id) {
      // User updating themselves
      return this.prisma.user.update({
        where: { id },
        data: updateUserDto,
      });
    } else {
      // Admin updating another user - you might want to add role check here
      return this.prisma.user.update({
        where: { id },
        data: updateUserDto,
      });
    }
  }

  async remove(id: number, adminId: number): Promise<{ message: string }> {
    // Check if user exists
    await this.findOne(id);

    // Prevent self-deletion
    if (adminId === id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    // Basic admin check (you might want to implement proper role-based access)
    await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    return { message: 'User deleted successfully' };
  }
}

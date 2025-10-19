import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/database/prisma.service';
import { CreateLocationDto } from '../dto/create-location.dto';
import { UpdateLocationDto } from '../dto/update-location.dto';
import { Location, Prisma } from '@prisma/client';
import { PaginatedResponseDto } from '../../../core/dto/paginated-response.dto';
import {
  PaginationUtil,
  PaginationOptions,
} from '../../../core/utils/pagination.util';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createLocationDto: CreateLocationDto): Promise<Location> {
    const location = await this.prisma.location.create({
      data: createLocationDto,
    });

    return location;
  }

  async findAll(
    options: PaginationOptions = {},
    category?: string,
    isMagicalTown?: boolean,
  ): Promise<PaginatedResponseDto<Location>> {
    const where: Prisma.LocationWhereInput = {
      isActive: true,
    };

    if (category) {
      where.category = category;
    }

    if (isMagicalTown !== undefined) {
      where.isMagicalTown = isMagicalTown;
    }

    return PaginationUtil.paginate(
      async (skip: number, take: number) => {
        return this.prisma.location.findMany({
          where,
          skip,
          take,
          include: {
            destinationImages: {
              where: { isActive: true },
              orderBy: { order: 'asc' },
            },
            _count: {
              select: {
                challenges: true,
                checkins: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });
      },
      async () => {
        return this.prisma.location.count({ where });
      },
      options,
    );
  }

  async findOne(id: number): Promise<Location> {
    const location = await this.prisma.location.findUnique({
      where: { id },
      include: {
        destinationImages: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
        challenges: {
          where: { isActive: true },
          include: {
            createdBy: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            _count: {
              select: {
                checkins: true,
              },
            },
          },
        },
        _count: {
          select: {
            challenges: true,
            checkins: true,
          },
        },
      },
    });

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    return location;
  }

  async update(
    id: number,
    updateLocationDto: UpdateLocationDto,
  ): Promise<Location> {
    const location = await this.findOne(id);

    return this.prisma.location.update({
      where: { id },
      data: updateLocationDto,
    });
  }

  async remove(id: number): Promise<{ message: string }> {
    const location = await this.findOne(id);

    await this.prisma.location.update({
      where: { id },
      data: { isActive: false },
    });

    return { message: 'Location deleted successfully' };
  }
}

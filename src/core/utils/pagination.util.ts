import { PaginatedResponseDto } from '../dto/paginated-response.dto';

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export class PaginationUtil {
  static async paginate<T>(
    findManyFn: (skip: number, take: number) => Promise<T[]>,
    countFn: () => Promise<number>,
    options: PaginationOptions = {},
  ): Promise<PaginatedResponseDto<T>> {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 10));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      findManyFn(skip, limit),
      countFn(),
    ]);

    return new PaginatedResponseDto(data, total, page, limit);
  }
}


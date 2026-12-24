import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateMediaDto } from './dto/create-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';

@Injectable()
export class MediaService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.mediaFile.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.mediaFile.count(),
    ]);
    return {
      data: data.map((media) => ({ ...media, size: Number(media.size) })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, user: User) {
    const media = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('Media file not found');
    this.assertCanManage(media.uploaderId, user);
    return { ...media, size: Number(media.size) };
  }

  async create(data: CreateMediaDto, user: User) {
    const media = await this.prisma.mediaFile.create({
      data: { ...data, size: BigInt(data.size), uploaderId: user.id },
    });
    return { ...media, size: Number(media.size) };
  }

  async update(id: string, data: UpdateMediaDto, user: User) {
    const existing = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Media file not found');
    this.assertCanManage(existing.uploaderId, user);
    const media = await this.prisma.mediaFile.update({
      where: { id },
      data: { ...data, size: data.size === undefined ? undefined : BigInt(data.size) },
    });
    return { ...media, size: Number(media.size) };
  }

  async remove(id: string, user: User) {
    const existing = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Media file not found');
    this.assertCanManage(existing.uploaderId, user);
    const media = await this.prisma.mediaFile.delete({ where: { id } });
    return { ...media, size: Number(media.size) };
  }

  private assertCanManage(uploaderId: string | null, user: User) {
    if (user.role !== 'ADMIN' && uploaderId !== user.id) {
      throw new ForbiddenException('You can only manage media files that you uploaded');
    }
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AnnouncementDto } from './announcement.dto';

@Injectable()
export class AnnouncementService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublished({ page = 1, limit = 10 }: PaginationDto) {
    const now = new Date();
    const where = {
      publishedAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    };
    const [data, total] = await Promise.all([
      this.prisma.announcement.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.announcement.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.announcement.findMany({
        include: { creator: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.announcement.count(),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, publicOnly = false) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
      include: publicOnly ? undefined : { creator: true },
    });
    if (!announcement) throw new NotFoundException('Announcement not found');
    if (publicOnly) {
      const now = new Date();
      if (
        !announcement.publishedAt ||
        announcement.publishedAt > now ||
        (announcement.expiresAt && announcement.expiresAt <= now)
      ) {
        throw new NotFoundException('Announcement not found');
      }
    }
    return announcement;
  }

  create(data: AnnouncementDto, user: User) {
    return this.prisma.announcement.create({
      data: {
        title: data.title,
        content: data.content,
        creatorId: user.id,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
    });
  }

  async update(id: string, data: Partial<AnnouncementDto>) {
    await this.findOne(id);
    return this.prisma.announcement.update({
      where: { id },
      data: {
        ...data,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : undefined,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.announcement.delete({ where: { id } });
  }
}

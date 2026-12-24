import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MediaLikeService {
  constructor(private readonly prisma: PrismaService) {}

  async findMine(userId: string, { page = 1, limit = 10 }: PaginationDto) {
    const where = { userId };
    const [data, total] = await Promise.all([
      this.prisma.mediaLike.findMany({ where, include: { mediaContent: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.mediaLike.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async like(mediaContentId: string, userId: string) {
    const content = await this.prisma.mediaContent.findUnique({ where: { id: mediaContentId } });
    if (!content) throw new NotFoundException('Media content not found');
    return this.prisma.mediaLike.upsert({ where: { userId_mediaContentId: { userId, mediaContentId } }, create: { userId, mediaContentId }, update: {} });
  }

  async unlike(mediaContentId: string, userId: string) {
    const where = { userId_mediaContentId: { userId, mediaContentId } };
    const existing = await this.prisma.mediaLike.findUnique({ where });
    if (!existing) throw new NotFoundException('Media like not found');
    return this.prisma.mediaLike.delete({ where });
  }
}

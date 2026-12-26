import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { MediaContentDto } from './media-content.dto';
@Injectable()
export class MediaContentService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto, admin = false) {
    const where = admin ? {} : { status: 'PUBLISHED' as const };
    const [data, total] = await Promise.all([
      this.prisma.mediaContent.findMany({ where, include: { category: true, coach: true, mediaFile: true, thumbnail: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.mediaContent.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  async findOne(id: string, admin = false) {
    const item = await this.prisma.mediaContent.findUnique({ where: { id }, include: { category: true, coach: true, mediaFile: true, thumbnail: true } });
    if (!item || (!admin && item.status !== 'PUBLISHED')) throw new NotFoundException('Media content not found');
    return item;
  }
  async submit(data: MediaContentDto, user: User) {
    const coach = await this.prisma.coachProfile.findUnique({ where: { userId: user.id } });
    if (user.role !== 'ADMIN' && !coach) throw new ForbiddenException('Coach profile required');
    return this.prisma.mediaContent.create({ data: { title: data.title, description: data.description, categoryId: data.categoryId, mediaFileId: data.mediaFileId, thumbnailId: data.thumbnailId, status: user.role === 'ADMIN' ? (data.status ?? 'DRAFT') : 'PENDING_REVIEW', coachId: coach?.id } });
  }
  async update(id: string, data: Partial<MediaContentDto>) { await this.findOne(id, true); return this.prisma.mediaContent.update({ where: { id }, data }); }
  async remove(id: string) { await this.findOne(id, true); return this.prisma.mediaContent.delete({ where: { id } }); }
}

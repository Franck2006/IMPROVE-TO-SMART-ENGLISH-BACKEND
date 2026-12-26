import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ContentCategoryDto } from './content-category.dto';
@Injectable()
export class ContentCategoryService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.contentCategory.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { name: 'asc' } }),
      this.prisma.contentCategory.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  create(data: ContentCategoryDto) { return this.prisma.contentCategory.create({ data }); }
  async update(id: string, data: Partial<ContentCategoryDto>) {
    if (!await this.prisma.contentCategory.findUnique({ where: { id } })) throw new NotFoundException('Content category not found');
    return this.prisma.contentCategory.update({ where: { id }, data });
  }
  async remove(id: string) {
    if (!await this.prisma.contentCategory.findUnique({ where: { id } })) throw new NotFoundException('Content category not found');
    return this.prisma.contentCategory.delete({ where: { id } });
  }
}

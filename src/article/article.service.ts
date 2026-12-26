import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ArticleDto } from './article.dto';
@Injectable()
export class ArticleService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto, admin = false) {
    const where = admin ? {} : { status: 'PUBLISHED' as const };
    const [data, total] = await Promise.all([
      this.prisma.article.findMany({ where, include: { category: true, coverImage: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.article.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  async findOne(id: string, admin = false) {
    const article = await this.prisma.article.findUnique({ where: { id }, include: { category: true, coverImage: true } });
    if (!article || (!admin && article.status !== 'PUBLISHED')) throw new NotFoundException('Article not found');
    return article;
  }
  create(data: ArticleDto) { return this.prisma.article.create({ data: { ...data, status: data.status ?? 'DRAFT' } }); }
  async update(id: string, data: Partial<ArticleDto>) { await this.findOne(id, true); return this.prisma.article.update({ where: { id }, data }); }
  async remove(id: string) { await this.findOne(id, true); return this.prisma.article.delete({ where: { id } }); }
}

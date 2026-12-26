import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateFlashcardCategoryDto } from './dto/flashcard-category.dto';
@Injectable()
export class FlashcardCategoryService {
  constructor(private readonly prisma: PrismaService) {}
  async list({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.flashcardCategory.findMany({
        include: { _count: { select: { flashcards: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.flashcardCategory.count(),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
  async get(id: string) {
    const x = await this.prisma.flashcardCategory.findUnique({
      where: { id },
      include: { flashcards: true },
    });
    if (!x) throw new NotFoundException('Flashcard category not found');
    return x;
  }
  create(d: CreateFlashcardCategoryDto) {
    return this.prisma.flashcardCategory.create({ data: d });
  }
  async update(id: string, d: Partial<CreateFlashcardCategoryDto>) {
    await this.get(id);
    return this.prisma.flashcardCategory.update({ where: { id }, data: d });
  }
  async remove(id: string) {
    await this.get(id);
    return this.prisma.flashcardCategory.delete({ where: { id } });
  }
}

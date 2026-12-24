import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateFlashcardDto } from './dto/create-flashcard.dto';
import { UpdateFlashcardDto } from './dto/update-flashcard.dto';
import { CreateFlashcardExampleDto } from './dto/create-flashcard-example.dto';

@Injectable()
export class FlashcardService {
  constructor(private readonly prisma: PrismaService) {}

  async list({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.flashcard.findMany({
        include: { category: true, examples: true, image: true, audio: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.flashcard.count(),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async get(id: string) {
    const item = await this.prisma.flashcard.findUnique({
      where: { id },
      include: { category: true, examples: true, image: true, audio: true },
    });
    if (!item) throw new NotFoundException('Flashcard not found');
    return item;
  }

  create(data: CreateFlashcardDto) {
    return this.prisma.flashcard.create({ data });
  }

  async update(id: string, data: UpdateFlashcardDto) {
    await this.get(id);
    return this.prisma.flashcard.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.get(id);
    return this.prisma.flashcard.delete({ where: { id } });
  }

  async listExamples(flashcardId: string, pagination: PaginationDto) {
    await this.get(flashcardId);
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await Promise.all([
      this.prisma.flashcardExample.findMany({
        where: { flashcardId },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.flashcardExample.count({ where: { flashcardId } }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  createExample(data: CreateFlashcardExampleDto) {
    return this.prisma.flashcardExample.create({ data });
  }

  async updateExample(id: string, data: Partial<CreateFlashcardExampleDto>) {
    const item = await this.prisma.flashcardExample.findUnique({
      where: { id },
    });
    if (!item) throw new NotFoundException('Flashcard example not found');
    return this.prisma.flashcardExample.update({ where: { id }, data });
  }

  async removeExample(id: string) {
    const item = await this.prisma.flashcardExample.findUnique({
      where: { id },
    });
    if (!item) throw new NotFoundException('Flashcard example not found');
    return this.prisma.flashcardExample.delete({ where: { id } });
  }

  async like(flashcardId: string, userId: string) {
    await this.get(flashcardId);
    return this.prisma.flashcardLike.upsert({
      where: { userId_flashcardId: { userId, flashcardId } },
      create: { userId, flashcardId },
      update: {},
    });
  }

  async unlike(flashcardId: string, userId: string) {
    const existing = await this.prisma.flashcardLike.findUnique({
      where: { userId_flashcardId: { userId, flashcardId } },
    });
    if (!existing) throw new NotFoundException('Flashcard like not found');
    return this.prisma.flashcardLike.delete({
      where: { userId_flashcardId: { userId, flashcardId } },
    });
  }

  async favorite(flashcardId: string, userId: string) {
    await this.get(flashcardId);
    return this.prisma.flashcardFavorite.upsert({
      where: { userId_flashcardId: { userId, flashcardId } },
      create: { userId, flashcardId },
      update: {},
    });
  }

  async unfavorite(flashcardId: string, userId: string) {
    const existing = await this.prisma.flashcardFavorite.findUnique({
      where: { userId_flashcardId: { userId, flashcardId } },
    });
    if (!existing) throw new NotFoundException('Flashcard favorite not found');
    return this.prisma.flashcardFavorite.delete({
      where: { userId_flashcardId: { userId, flashcardId } },
    });
  }
}

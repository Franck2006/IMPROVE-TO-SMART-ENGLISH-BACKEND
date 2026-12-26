import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { GradingScaleDto } from './grading-scale.dto';
@Injectable()
export class GradingScaleService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.gradingScale.findMany({
        include: { bands: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.gradingScale.count(),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
  async findOne(id: string) {
    const x = await this.prisma.gradingScale.findUnique({
      where: { id },
      include: { bands: true },
    });
    if (!x) throw new NotFoundException('Grading scale not found');
    return x;
  }
  create(d: GradingScaleDto) {
    return this.prisma.gradingScale.create({ data: d });
  }
  async update(id: string, d: Partial<GradingScaleDto>) {
    await this.findOne(id);
    return this.prisma.gradingScale.update({ where: { id }, data: d });
  }
  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.gradingScale.delete({ where: { id } });
  }
}

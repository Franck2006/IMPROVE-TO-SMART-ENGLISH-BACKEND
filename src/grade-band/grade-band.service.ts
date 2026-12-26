import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GradeBandDto } from './grade-band.dto';
@Injectable()
export class GradeBandService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll(scaleId: string, { page = 1, limit = 10 }: PaginationDto) {
    if (
      !(await this.prisma.gradingScale.findUnique({ where: { id: scaleId } }))
    )
      throw new NotFoundException('Grading scale not found');
    const where = { scaleId };
    const [data, total] = await Promise.all([
      this.prisma.gradeBand.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { minPercent: 'asc' },
      }),
      this.prisma.gradeBand.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
  async create(d: GradeBandDto) {
    if (d.minPercent > d.maxPercent)
      throw new BadRequestException('minPercent cannot exceed maxPercent');
    if (
      !(await this.prisma.gradingScale.findUnique({ where: { id: d.scaleId } }))
    )
      throw new NotFoundException('Grading scale not found');
    return this.prisma.gradeBand.create({ data: d });
  }
  async update(id: string, d: Partial<GradeBandDto>) {
    const x = await this.prisma.gradeBand.findUnique({ where: { id } });
    if (!x) throw new NotFoundException('Grade band not found');
    const min = d.minPercent ?? Number(x.minPercent),
      max = d.maxPercent ?? Number(x.maxPercent);
    if (min > max)
      throw new BadRequestException('minPercent cannot exceed maxPercent');
    return this.prisma.gradeBand.update({ where: { id }, data: d });
  }
  async remove(id: string) {
    if (!(await this.prisma.gradeBand.findUnique({ where: { id } })))
      throw new NotFoundException('Grade band not found');
    return this.prisma.gradeBand.delete({ where: { id } });
  }
}

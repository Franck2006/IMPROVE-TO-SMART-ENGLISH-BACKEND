import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCoachDto } from './dto/create-coach.dto';
import { UpdateCoachDto } from './dto/update-coach.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CoachService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.coachProfile.findMany({
        include: { user: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coachProfile.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const coach = await this.prisma.coachProfile.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!coach) throw new NotFoundException('Coach not found');
    return coach;
  }

  create(data: CreateCoachDto) {
    return this.prisma.coachProfile.create({ data });
  }

  async update(id: string, data: UpdateCoachDto) {
    await this.findOne(id);
    return this.prisma.coachProfile.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.coachProfile.delete({ where: { id } });
  }
}

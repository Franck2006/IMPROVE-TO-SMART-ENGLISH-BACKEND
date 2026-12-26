import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
@Injectable()
export class ExerciseService {
  constructor(private readonly prisma: PrismaService) {}
  async list(model: any, where: any, p: PaginationDto, include?: any) {
    const page = p.page ?? 1,
      limit = p.limit ?? 10;
    const [data, total] = await Promise.all([
      model.findMany({
        where,
        include,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      model.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
  async get(model: any, id: string, include?: any) {
    const x = await model.findUnique({ where: { id }, include });
    if (!x) throw new NotFoundException('Resource not found');
    return x;
  }
  async exerciseOwner(user: User) {
    if (user.role === 'ADMIN') return;
    const c = await this.prisma.coachProfile.findUnique({
      where: { userId: user.id },
    });
    if (!c) throw new ForbiddenException('Coach profile required');
    return c.id;
  }
  async start(exerciseId: string, user: User) {
    const s = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!s) throw new ForbiddenException('Student profile required');
    if (!(await this.prisma.exercise.findUnique({ where: { id: exerciseId } })))
      throw new NotFoundException('Exercise not found');
    return this.prisma.exerciseAttempt.create({
      data: { exerciseId, studentId: s.id },
    });
  }
  async myAttempts(user: User, p: PaginationDto) {
    const s = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!s) throw new ForbiddenException('Student profile required');
    return this.list(this.prisma.exerciseAttempt, { studentId: s.id }, p, {
      exercise: true,
      answers: true,
    });
  }
}

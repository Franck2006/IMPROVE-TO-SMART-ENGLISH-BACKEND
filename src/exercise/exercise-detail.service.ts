import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExerciseDetailService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    delegate: any,
    where: any,
    pagination: PaginationDto,
    include?: any,
  ) {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const [data, total] = await Promise.all([
      delegate.findMany({
        where,
        include,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      delegate.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async require(model: any, where: any, message: string) {
    const row = await model.findUnique({ where });
    if (!row) throw new NotFoundException(message);
    return row;
  }

  async ensureOwnAttempt(attemptId: string, user: User) {
    const attempt = await this.prisma.exerciseAttempt.findUnique({
      where: { id: attemptId },
      include: { student: true },
    });
    if (!attempt) throw new NotFoundException('Exercise attempt not found');
    if (user.role !== 'ADMIN' && attempt.student.userId !== user.id) {
      throw new ForbiddenException(
        'You can only access your own exercise attempts',
      );
    }
    return attempt;
  }

  async ensureOwnAnswer(answerId: string, user: User) {
    const answer = await this.prisma.exerciseAnswer.findUnique({
      where: { id: answerId },
      include: { attempt: { include: { student: true } } },
    });
    if (!answer) throw new NotFoundException('Exercise answer not found');
    if (user.role !== 'ADMIN' && answer.attempt.student.userId !== user.id) {
      throw new ForbiddenException(
        'You can only access your own exercise answers',
      );
    }
    return answer;
  }
}

import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
@Injectable()
export class GradeRevisionService {
  constructor(private readonly prisma: PrismaService) {}

  private async whereFor(user: User) {
    if (user.role === 'ADMIN') return {};
    if (user.role === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: user.id },
      });
      return { grade: { studentId: student?.id ?? '' } };
    }
    if (user.role === 'COACH') {
      const coach = await this.prisma.coachProfile.findUnique({
        where: { userId: user.id },
      });
      const links = coach
        ? await this.prisma.studentCoach.findMany({
            where: { coachId: coach.id },
            select: { studentId: true },
          })
        : [];
      return { grade: { studentId: { in: links.map((x) => x.studentId) } } };
    }
    throw new ForbiddenException();
  }

  async findAll(user: User, { page = 1, limit = 10 }: PaginationDto) {
    const where = await this.whereFor(user);
    const [data, total] = await Promise.all([
      this.prisma.gradeRevision.findMany({
        where,
        include: {
          grade: { include: { student: { include: { user: true } } } },
          revisedBy: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.gradeRevision.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, user: User) {
    const x = await this.prisma.gradeRevision.findUnique({
      where: { id },
      include: { grade: { include: { student: true } }, revisedBy: true },
    });
    if (!x) throw new NotFoundException('Grade revision not found');
    const where = await this.whereFor(user);
    if (
      user.role !== 'ADMIN' &&
      !(await this.prisma.gradeRevision.findFirst({ where: { id, ...where } }))
    )
      throw new ForbiddenException('You cannot access this grade revision');
    return x;
  }
}

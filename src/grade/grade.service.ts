import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GradeDto, UpdateGradeDto } from './grade.dto';
@Injectable()
export class GradeService {
  constructor(private readonly prisma: PrismaService) {}
  private async canAccess(studentId: string, user: User) {
    if (user.role === 'ADMIN') return true;
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });
    if (user.role === 'STUDENT') return student?.userId === user.id;
    if (user.role === 'COACH') {
      const coach = await this.prisma.coachProfile.findUnique({
        where: { userId: user.id },
      });
      if (!coach) return false;
      return !!(await this.prisma.studentCoach.findUnique({
        where: { studentId_coachId: { studentId, coachId: coach.id } },
      }));
    }
    return false;
  }
  async findAll(user: User, { page = 1, limit = 10 }: PaginationDto) {
    let where: any = {};
    if (user.role === 'STUDENT') {
      const s = await this.prisma.studentProfile.findUnique({
        where: { userId: user.id },
      });
      where = { studentId: s?.id ?? '' };
    } else if (user.role === 'COACH') {
      const c = await this.prisma.coachProfile.findUnique({
        where: { userId: user.id },
      });
      const links = c
        ? await this.prisma.studentCoach.findMany({
            where: { coachId: c.id },
            select: { studentId: true },
          })
        : [];
      where = { studentId: { in: links.map((x) => x.studentId) } };
    } else if (user.role !== 'ADMIN') throw new ForbiddenException();
    const [data, total] = await Promise.all([
      this.prisma.grade.findMany({
        where,
        include: {
          submission: true,
          student: { include: { user: true } },
          evaluator: true,
          revisions: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.grade.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
  async findOne(id: string, user: User) {
    const x = await this.prisma.grade.findUnique({
      where: { id },
      include: {
        submission: true,
        student: { include: { user: true } },
        evaluator: true,
        revisions: true,
      },
    });
    if (!x) throw new NotFoundException('Grade not found');
    if (!(await this.canAccess(x.studentId, user)))
      throw new ForbiddenException('You cannot access this grade');
    return x;
  }
  async create(d: GradeDto, user: User) {
    if (user.role !== 'ADMIN' && user.role !== 'COACH')
      throw new ForbiddenException();
    const sub = await this.prisma.assignmentSubmission.findUnique({
      where: { id: d.submissionId },
    });
    if (!sub) throw new NotFoundException('Submission not found');
    if (!(await this.canAccess(sub.studentId, user)))
      throw new ForbiddenException('Student is not assigned to this coach');
    return this.prisma.$transaction(async (tx) => {
      const grade = await tx.grade.create({
        data: {
          submissionId: d.submissionId,
          studentId: sub.studentId,
          evaluatorId: user.id,
          score: d.score,
          maxScore: d.maxScore,
          feedback: d.feedback,
        },
      });
      await tx.assignmentSubmission.update({
        where: { id: sub.id },
        data: { status: 'GRADED' },
      });
      return grade;
    });
  }
  async update(id: string, d: UpdateGradeDto, user: User) {
    if (user.role !== 'ADMIN' && user.role !== 'COACH')
      throw new ForbiddenException();
    const existing = await this.prisma.grade.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Grade not found');
    if (!(await this.canAccess(existing.studentId, user)))
      throw new ForbiddenException('Student is not assigned to this coach');
    return this.prisma.$transaction(async (tx) => {
      await tx.gradeRevision.create({
        data: {
          gradeId: id,
          oldScore: existing.score,
          newScore: d.score,
          oldMaxScore: existing.maxScore,
          newMaxScore: d.maxScore,
          reason: d.reason ?? 'CORRECTION',
          comment: d.comment,
          revisedById: user.id,
        },
      });
      return tx.grade.update({
        where: { id },
        data: {
          score: d.score,
          maxScore: d.maxScore,
          feedback: d.feedback,
          evaluatorId: user.id,
        },
      });
    });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCoachStudentDto } from './dto/create-coach-student.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CoachStudentService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.studentCoach.findMany({
        include: { student: { include: { user: true } }, coach: { include: { user: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { assignedAt: 'desc' },
      }),
      this.prisma.studentCoach.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(studentId: string, coachId: string) {
    const link = await this.prisma.studentCoach.findUnique({
      where: { studentId_coachId: { studentId, coachId } },
      include: { student: { include: { user: true } }, coach: { include: { user: true } } },
    });
    if (!link) throw new NotFoundException('Coach-student relationship not found');
    return link;
  }

  create(data: CreateCoachStudentDto) {
    return this.prisma.studentCoach.create({
      data,
      include: { student: true, coach: true },
    });
  }

  async remove(studentId: string, coachId: string) {
    await this.findOne(studentId, coachId);
    return this.prisma.studentCoach.delete({
      where: { studentId_coachId: { studentId, coachId } },
    });
  }
}

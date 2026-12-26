import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GroupStudentService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyGroups(user: User, { page = 1, limit = 10 }: PaginationDto) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!student) throw new ForbiddenException('Student profile required');

    const where = { studentId: student.id, leftAt: null };
    const [data, total] = await Promise.all([
      this.prisma.groupStudent.findMany({
        where,
        include: { group: { include: { coach: { include: { user: true } } } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { joinedAt: 'desc' },
      }),
      this.prisma.groupStudent.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async listGroupStudents(
    groupId: string,
    user: User,
    { page = 1, limit = 10 }: PaginationDto,
  ) {
    await this.assertCanManageGroup(groupId, user);
    const where = { groupId, leftAt: null };
    const [data, total] = await Promise.all([
      this.prisma.groupStudent.findMany({
        where,
        include: { student: { include: { user: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { joinedAt: 'desc' },
      }),
      this.prisma.groupStudent.count({ where }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async addStudent(groupId: string, studentId: string, user: User) {
    await this.assertCanManageGroup(groupId, user);
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student not found');

    return this.prisma.groupStudent.upsert({
      where: { groupId_studentId: { groupId, studentId } },
      create: { groupId, studentId },
      update: { joinedAt: new Date(), leftAt: null },
    });
  }

  async removeStudent(groupId: string, studentId: string, user: User) {
    await this.assertCanManageGroup(groupId, user);
    const membership = await this.prisma.groupStudent.findUnique({
      where: { groupId_studentId: { groupId, studentId } },
    });
    if (!membership || membership.leftAt) {
      throw new NotFoundException('Active group membership not found');
    }
    return this.prisma.groupStudent.update({
      where: { groupId_studentId: { groupId, studentId } },
      data: { leftAt: new Date() },
    });
  }

  private async assertCanManageGroup(groupId: string, user: User) {
    const group = await this.prisma.classGroup.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Class group not found');
    if (user.role === 'ADMIN') return;

    const coach = await this.prisma.coachProfile.findUnique({
      where: { userId: user.id },
    });
    if (!coach || group.coachId !== coach.id) {
      throw new ForbiddenException(
        'You can manage memberships only in your groups',
      );
    }
  }
}

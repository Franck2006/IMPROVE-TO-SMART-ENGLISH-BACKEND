import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateAssignmentDto } from './dto/assignment.dto';
@Injectable()
export class AssignmentService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: PaginationDto) {
    const p = page.page ?? 1,
      l = page.limit ?? 10;
    const [data, total] = await Promise.all([
      this.prisma.assignment.findMany({
        include: { coach: true, attachment: true, groups: true, targets: true },
        skip: (p - 1) * l,
        take: l,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.assignment.count(),
    ]);
    return {
      data,
      meta: { total, page: p, limit: l, totalPages: Math.ceil(total / l) },
    };
  }

  async findOne(id: string) {
    const row = await this.prisma.assignment.findUnique({
      where: { id },
      include: {
        coach: true,
        attachment: true,
        groups: true,
        targets: true,
        assignmentSubmissions: true,
      },
    });
    if (!row) throw new NotFoundException('Assignment not found');
    return row;
  }

  async create(data: CreateAssignmentDto, user: User) {
    const profile = await this.prisma.coachProfile.findUnique({ where: { userId: user.id } });
    const coachId = user.role === 'ADMIN' ? data.coachId ?? profile?.id : profile?.id;
    if (!coachId) throw new ForbiddenException('A coach profile is required to create assignments');
    return this.prisma.assignment.create({
      data: {
        title: data.title,
        description: data.description,
        instructions: data.instructions,
        status: data.status,
        attachmentId: data.attachmentId,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        maxScore: data.maxScore,
        coachId,
      },
    });
  }

  async update(id: string, data: Partial<CreateAssignmentDto>) {
    await this.findOne(id);
    return this.prisma.assignment.update({
      where: { id },
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });
  }
  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.assignment.delete({ where: { id } });
  }
}

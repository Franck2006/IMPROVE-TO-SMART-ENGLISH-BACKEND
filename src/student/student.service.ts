import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.studentProfile.findMany({
        include: { user: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.studentProfile.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  create(data: CreateStudentDto) {
    return this.prisma.studentProfile.create({
      data: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      },
    });
  }

  async update(id: string, data: UpdateStudentDto) {
    await this.findOne(id);
    return this.prisma.studentProfile.update({
      where: { id },
      data: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.studentProfile.delete({ where: { id } });
  }
}

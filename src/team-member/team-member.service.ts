import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';

@Injectable()
export class TeamMemberService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.teamMember.findMany({
        include: { user: true, photo: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.teamMember.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const member = await this.prisma.teamMember.findUnique({
      where: { id },
      include: { user: true, photo: true },
    });
    if (!member) throw new NotFoundException('Team member not found');
    return member;
  }

  create(data: CreateTeamMemberDto) {
    return this.prisma.teamMember.create({
      data: {
        name: data.name,
        position: data.position,
        bio: data.bio,
        ...(data.userId ? { user: { connect: { id: data.userId } } } : {}),
        ...(data.photoId ? { photo: { connect: { id: data.photoId } } } : {}),
      },
    });
  }

  async update(id: string, data: UpdateTeamMemberDto) {
    await this.findOne(id);
    return this.prisma.teamMember.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.teamMember.delete({ where: { id } });
  }
}

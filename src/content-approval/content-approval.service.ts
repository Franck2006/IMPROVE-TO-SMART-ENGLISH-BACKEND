import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContentApprovalDto } from './dto/create-content-approval.dto';

@Injectable()
export class ContentApprovalService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.contentApproval.findMany({ include: { reviewer: true, mediaContent: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.contentApproval.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const approval = await this.prisma.contentApproval.findUnique({ where: { id }, include: { reviewer: true, mediaContent: true } });
    if (!approval) throw new NotFoundException('Content approval not found');
    return approval;
  }

  async create(data: CreateContentApprovalDto, reviewer: User) {
    const content = await this.prisma.mediaContent.findUnique({ where: { id: data.mediaContentId } });
    if (!content) throw new NotFoundException('Media content not found');
    return this.prisma.$transaction(async (tx) => {
      const approval = await tx.contentApproval.create({ data: { ...data, reviewerId: reviewer.id } });
      const contentStatus = {
        PENDING: 'PENDING_REVIEW',
        APPROVED: 'APPROVED',
        REJECTED: 'REJECTED',
      } as const;
      await tx.mediaContent.update({
        where: { id: data.mediaContentId },
        data: { status: contentStatus[data.status] },
      });
      return approval;
    });
  }
}

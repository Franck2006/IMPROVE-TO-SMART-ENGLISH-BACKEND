import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmailApprovalDto } from './dto/create-email-approval.dto';

@Injectable()
export class EmailApprovalService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.emailApproval.findMany({ include: { campaign: true, reviewer: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.emailApproval.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  async findOne(id: string) {
    const item = await this.prisma.emailApproval.findUnique({ where: { id }, include: { campaign: true, reviewer: true } });
    if (!item) throw new NotFoundException('Email approval not found');
    return item;
  }
  async review(data: CreateEmailApprovalDto, reviewer: User) {
    const campaign = await this.prisma.emailCampaign.findUnique({ where: { id: data.campaignId }, select: { id: true } });
    if (!campaign) throw new NotFoundException('Email campaign not found');
    const campaignStatus = { PENDING: 'PENDING_APPROVAL', APPROVED: 'APPROVED', REJECTED: 'DRAFT' } as const;
    return this.prisma.$transaction(async (tx) => {
      const approval = await tx.emailApproval.create({ data: { ...data, reviewerId: reviewer.id } });
      await tx.emailCampaign.update({ where: { id: data.campaignId }, data: { status: campaignStatus[data.status] } });
      return approval;
    });
  }
}

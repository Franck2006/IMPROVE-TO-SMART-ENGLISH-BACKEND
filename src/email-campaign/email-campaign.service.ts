import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmailCampaignDto } from './dto/create-email-campaign.dto';
import { UpdateEmailCampaignDto } from './dto/update-email-campaign.dto';

@Injectable()
export class EmailCampaignService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.emailCampaign.findMany({ include: { creator: true, recipients: true, approvals: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.emailCampaign.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  async findOne(id: string) {
    const campaign = await this.prisma.emailCampaign.findUnique({ where: { id }, include: { creator: true, recipients: true, approvals: { include: { reviewer: true } } } });
    if (!campaign) throw new NotFoundException('Email campaign not found');
    return campaign;
  }
  create(data: CreateEmailCampaignDto, user: User) {
    return this.prisma.emailCampaign.create({ data: { ...data, creatorId: user.id } });
  }
  async update(id: string, data: UpdateEmailCampaignDto) {
    await this.findOne(id);
    return this.prisma.emailCampaign.update({ where: { id }, data });
  }
  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.emailCampaign.delete({ where: { id } });
  }
}

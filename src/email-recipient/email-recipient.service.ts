import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmailRecipientDto } from './dto/create-email-recipient.dto';
import { UpdateEmailRecipientDto } from './dto/update-email-recipient.dto';

@Injectable()
export class EmailRecipientService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll(campaignId: string, { page = 1, limit = 10 }: PaginationDto) {
    const campaign = await this.prisma.emailCampaign.findUnique({ where: { id: campaignId }, select: { id: true } });
    if (!campaign) throw new NotFoundException('Email campaign not found');
    const where = { campaignId };
    const [data, total] = await Promise.all([
      this.prisma.emailRecipient.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { id: 'desc' } }),
      this.prisma.emailRecipient.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  async findOne(id: string) {
    const item = await this.prisma.emailRecipient.findUnique({ where: { id }, include: { campaign: true } });
    if (!item) throw new NotFoundException('Email recipient not found');
    return item;
  }
  async create(data: CreateEmailRecipientDto) {
    const campaign = await this.prisma.emailCampaign.findUnique({ where: { id: data.campaignId }, select: { id: true } });
    if (!campaign) throw new NotFoundException('Email campaign not found');
    return this.prisma.emailRecipient.create({ data: { ...data, email: data.email.trim().toLowerCase() } });
  }
  async update(id: string, data: UpdateEmailRecipientDto) {
    await this.findOne(id);
    return this.prisma.emailRecipient.update({ where: { id }, data });
  }
  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.emailRecipient.delete({ where: { id } });
  }
}

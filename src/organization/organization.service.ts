import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateMilestoneDto, CreateTestimonialDto } from './dto/organization.dto';

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  async listMilestones({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.milestone.findMany({ include: { image: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.milestone.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  createMilestone(data: CreateMilestoneDto) {
    return this.prisma.milestone.create({ data: {
      title: data.title, description: data.description, year: data.year,
      ...(data.imageId ? { image: { connect: { id: data.imageId } } } : {}),
    } });
  }
  async updateMilestone(id: string, data: Partial<CreateMilestoneDto>) {
    if (!await this.prisma.milestone.findUnique({ where: { id } })) throw new NotFoundException('Milestone not found');
    return this.prisma.milestone.update({ where: { id }, data });
  }
  async removeMilestone(id: string) {
    if (!await this.prisma.milestone.findUnique({ where: { id } })) throw new NotFoundException('Milestone not found');
    return this.prisma.milestone.delete({ where: { id } });
  }
  async listTestimonials({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.testimonial.findMany({ include: { photo: true }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.testimonial.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
  createTestimonial(data: CreateTestimonialDto) {
    return this.prisma.testimonial.create({ data: {
      name: data.name, content: data.content, position: data.position,
      ...(data.photoId ? { photo: { connect: { id: data.photoId } } } : {}),
    } });
  }
  async updateTestimonial(id: string, data: Partial<CreateTestimonialDto>) {
    if (!await this.prisma.testimonial.findUnique({ where: { id } })) throw new NotFoundException('Testimonial not found');
    return this.prisma.testimonial.update({ where: { id }, data });
  }
  async removeTestimonial(id: string) {
    if (!await this.prisma.testimonial.findUnique({ where: { id } })) throw new NotFoundException('Testimonial not found');
    return this.prisma.testimonial.delete({ where: { id } });
  }
}

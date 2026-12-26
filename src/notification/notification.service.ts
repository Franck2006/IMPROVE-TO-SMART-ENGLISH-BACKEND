import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, { page = 1, limit = 10 }: PaginationDto) {
    const where = { userId };
    const [data, total, unread] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { ...where, isRead: false } }),
    ]);
    return {
      data,
      meta: {
        total,
        unread,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, user: User) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });
    if (!notification) throw new NotFoundException('Notification not found');
    this.assertOwner(notification.userId, user);
    return notification;
  }

  async create(data: CreateNotificationDto) {
    return this.prisma.notification.create({ data });
  }

  async markRead(id: string, user: User) {
    await this.findOne(id, user);
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markUnread(id: string, user: User) {
    await this.findOne(id, user);
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: false, readAt: null },
    });
  }

  async remove(id: string, user: User) {
    await this.findOne(id, user);
    return this.prisma.notification.delete({ where: { id } });
  }

  private assertOwner(ownerId: string, user: User) {
    if (ownerId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'You can only access your own notifications',
      );
    }
  }
}

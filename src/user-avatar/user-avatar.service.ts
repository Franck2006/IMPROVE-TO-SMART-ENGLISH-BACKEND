import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { MediaService } from '../media/media.service';
import { PrismaService } from '../prisma/prisma.service';

type AvatarFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class UserAvatarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
  ) {}

  async getForUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { avatar: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user.avatar ? { ...user.avatar, size: Number(user.avatar.size) } : null;
  }

  async replace(user: User, file: AvatarFile, accessToken: string) {
    if (!file?.mimetype.startsWith('image/')) {
      throw new BadRequestException('Avatar must be an image');
    }
    const uploaded = await this.mediaService.upload(file, 'IMAGE', user, accessToken);
    try {
      const updated = await this.prisma.user.update({
        where: { id: user.id },
        data: { avatarId: uploaded.id },
        include: { avatar: true },
      });

      if (user.avatarId && user.avatarId !== uploaded.id) {
        await this.mediaService.remove(user.avatarId, user, accessToken);
      }
      return updated.avatar
        ? { ...updated.avatar, size: Number(updated.avatar.size) }
        : null;
    } catch (error) {
      const current = await this.prisma.user.findUnique({ where: { id: user.id } });
      if (current?.avatarId !== uploaded.id) {
        await this.mediaService.remove(uploaded.id, user, accessToken);
      }
      throw error;
    }
  }

  async remove(user: User, accessToken: string) {
    const current = await this.prisma.user.findUnique({ where: { id: user.id } });
    if (!current?.avatarId) throw new NotFoundException('No avatar is set');

    await this.prisma.user.update({ where: { id: user.id }, data: { avatarId: null } });
    return this.mediaService.remove(current.avatarId, user, accessToken);
  }
}

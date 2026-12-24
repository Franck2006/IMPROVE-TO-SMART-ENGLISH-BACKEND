import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SupabaseService } from '../supabase/supabase.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UpdateMediaDto } from './dto/update-media.dto';
import { MediaType } from '../../generated/prisma/client';

type UploadedMediaFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  async findAll({ page = 1, limit = 10 }: PaginationDto) {
    const [data, total] = await Promise.all([
      this.prisma.mediaFile.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.mediaFile.count(),
    ]);
    return {
      data: data.map((media) => ({ ...media, size: Number(media.size) })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, user: User) {
    const media = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('Media file not found');
    this.assertCanManage(media.uploaderId, user);
    return { ...media, size: Number(media.size) };
  }

  async upload(
    file: UploadedMediaFile,
    type: MediaType,
    user: User,
    accessToken: string,
  ) {
    if (!file) throw new BadRequestException('A file is required');
    const bucket = this.supabase.mediaBucket;
    const storageKey = `${user.id}/${randomUUID()}${extname(file.originalname)}`;
    const storage = this.supabase
      .createClient(accessToken)
      .storage.from(bucket);
    const { error: uploadError } = await storage.upload(
      storageKey,
      file.buffer,
      {
        contentType: file.mimetype,
        upsert: false,
      },
    );
    if (uploadError)
      throw new BadRequestException(
        `Supabase Storage upload failed: ${uploadError.message}`,
      );

    try {
      const { data: publicUrl } = storage.getPublicUrl(storageKey);
      const media = await this.prisma.mediaFile.create({
        data: {
          storageKey,
          bucket,
          url: publicUrl.publicUrl,
          fileName: file.originalname,
          mimeType: file.mimetype,
          type,
          size: BigInt(file.size),
          uploaderId: user.id,
        },
      });
      return { ...media, size: Number(media.size) };
    } catch (error) {
      await storage.remove([storageKey]);
      throw error;
    }
  }

  async update(
    id: string,
    file: UploadedMediaFile,
    data: UpdateMediaDto,
    user: User,
    accessToken: string,
  ) {
    if (!file) throw new BadRequestException('A replacement file is required');
    const existing = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Media file not found');
    this.assertCanManage(existing.uploaderId, user);
    if (existing.bucket !== this.supabase.mediaBucket) {
      throw new BadRequestException(
        'Media record is not stored in the configured media bucket',
      );
    }

    const storage = this.supabase
      .createClient(accessToken)
      .storage.from(existing.bucket);
    const newStorageKey = `${user.id}/${randomUUID()}${extname(file.originalname)}`;
    const { error: uploadError } = await storage.upload(
      newStorageKey,
      file.buffer,
      {
        contentType: file.mimetype,
        upsert: false,
      },
    );
    if (uploadError) {
      throw new BadRequestException(
        `Supabase Storage replacement upload failed: ${uploadError.message}`,
      );
    }

    try {
      const { data: publicUrl } = storage.getPublicUrl(newStorageKey);
      const media = await this.prisma.mediaFile.update({
        where: { id },
        data: {
          storageKey: newStorageKey,
          url: publicUrl.publicUrl,
          fileName: file.originalname,
          mimeType: file.mimetype,
          size: BigInt(file.size),
          type: data.type ?? existing.type,
        },
      });

      const { error: deleteError } = await storage.remove([
        existing.storageKey,
      ]);
      if (deleteError) {
        throw new BadRequestException(
          `The new file is active, but the previous file could not be removed from Supabase Storage: ${deleteError.message}`,
        );
      }
      return { ...media, size: Number(media.size) };
    } catch (error) {
      // Keep the newly uploaded object only when the database now points at it.
      const current = await this.prisma.mediaFile.findUnique({ where: { id } });
      if (current?.storageKey !== newStorageKey)
        await storage.remove([newStorageKey]);
      throw error;
    }
  }

  async remove(id: string, user: User, accessToken: string) {
    const existing = await this.prisma.mediaFile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Media file not found');
    this.assertCanManage(existing.uploaderId, user);
    if (existing.bucket !== this.supabase.mediaBucket) {
      throw new BadRequestException(
        'Media record is not stored in the configured media bucket',
      );
    }
    const { error: storageError } = await this.supabase
      .createClient(accessToken)
      .storage.from(existing.bucket)
      .remove([existing.storageKey]);
    if (storageError)
      throw new BadRequestException(
        `Supabase Storage delete failed: ${storageError.message}`,
      );
    const media = await this.prisma.mediaFile.delete({ where: { id } });
    return { ...media, size: Number(media.size) };
  }

  private assertCanManage(uploaderId: string | null, user: User) {
    if (user.role !== 'ADMIN' && uploaderId !== user.id) {
      throw new ForbiddenException(
        'You can only manage media files that you uploaded',
      );
    }
  }
}

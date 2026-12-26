import { Module } from '@nestjs/common';
import { ContentCategoryController } from './content-category.controller';
import { ContentCategoryService } from './content-category.service';
@Module({ controllers: [ContentCategoryController], providers: [ContentCategoryService] })
export class ContentCategoryModule {}

import { Module } from '@nestjs/common';
import { GradeBandController } from './grade-band.controller';
import { GradeBandService } from './grade-band.service';
@Module({ controllers: [GradeBandController], providers: [GradeBandService] })
export class GradeBandModule {}

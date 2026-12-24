import { Module } from '@nestjs/common';
import { MailSenderModule } from './mail-sender/mail-sender.module';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './supabase/supabase.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CoachModule } from './coach/coach.module';
import { StudentModule } from './student/student.module';
import { CoachStudentModule } from './coach-student/coach-student.module';
import { TeamMemberModule } from './team-member/team-member.module';
import { MediaModule } from './media/media.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailSenderModule,
    SupabaseModule,
    PrismaModule,
    AuthModule,
    CoachModule,
    StudentModule,
    CoachStudentModule,
    TeamMemberModule,
    MediaModule,
  ],
})
export class AppModule {}

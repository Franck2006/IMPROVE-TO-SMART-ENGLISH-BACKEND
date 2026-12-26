import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SupabaseService } from '../supabase/supabase.service';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
  ) {}

  async signUp(input: SignUpDto) {
    const email = input.email.trim().toLowerCase();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing)
      throw new ConflictException('An account with this email already exists');

    const emailRedirectTo = process.env.EMAIL_REDIRECT_URL;

    if (!emailRedirectTo)
      throw new BadRequestException('EMAIL_REDIRECT_URL must be set');

    const { data, error } = await this.supabase.createClient().auth.signUp({
      email,
      password: input.password,
      options: {
        emailRedirectTo,
        data: { firstName: input.firstName, lastName: input.lastName },
      },
    });

    if (error) throw new UnauthorizedException(error.message);

    if (!data.user)
      throw new UnauthorizedException('Supabase did not return a user');

    const user = await this.prisma.user.create({
      data: {
        id: data.user.id,
        email,
        firstName: input.firstName,
        lastName: input.lastName,
        emailVerifiedAt: data.user.email_confirmed_at
          ? new Date(data.user.email_confirmed_at)
          : null,
      },
    });

    console.log(data);
    return {
      user,
      session: data.session,
      message: data.session
        ? 'Account created successfully.'
        : 'Account created. Check your email to verify the address.',
    };
  }

  async signIn(input: SignInDto) {
    const { data, error } = await this.supabase
      .createClient()
      .auth.signInWithPassword({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });
    if (error || !data.user || !data.session) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: data.user.id },
    });
    if (!user || user.status !== 'ACTIVE') {
      await this.supabase
        .createClient(data.session.access_token)
        .auth.signOut();
      throw new UnauthorizedException('User is not active');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        emailVerifiedAt: data.user.email_confirmed_at
          ? new Date(data.user.email_confirmed_at)
          : user.emailVerifiedAt,
      },
    });
    return { user, session: data.session };
  }

  async signOut(accessToken: string) {
    const { error } = await this.supabase
      .createClient(accessToken)
      .auth.signOut({ scope: 'global' });
    if (error) throw new UnauthorizedException(error.message);
    return { success: true };
  }

  async refresh(refreshToken: string) {
    const { data, error } = await this.supabase
      .createClient()
      .auth.refreshSession({
        refresh_token: refreshToken,
      });
    if (error || !data.session)
      throw new UnauthorizedException('Invalid refresh token');
    if (!data.user) throw new UnauthorizedException('Invalid refresh token');
    const user = await this.prisma.user.findUnique({
      where: { id: data.user.id },
    });
    if (!user || user.status !== 'ACTIVE') {
      await this.supabase
        .createClient(data.session.access_token)
        .auth.signOut();
      throw new UnauthorizedException('User is not active');
    }
    return { user, session: data.session };
  }
}

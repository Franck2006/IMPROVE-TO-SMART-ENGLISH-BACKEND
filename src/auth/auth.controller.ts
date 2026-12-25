import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import type { User } from '../../generated/prisma/client';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get the authenticated application user',
    description:
      'Validates the bearer access token and returns the matching active application user.',
  })
  @ApiOkResponse({ description: 'Authenticated user profile' })
  me(@CurrentUser() user: User) {
    return user;
  }

  @Public()
  @Post('sign-up')
  @ApiOperation({
    summary: 'Create a Supabase account and application user',
    description:
      'Registers credentials with Supabase Auth and creates the matching Prisma user profile.',
  })
  @ApiOkResponse({ description: 'User profile and Supabase session' })
  signUp(@Body() body: SignUpDto) {
    return this.auth.signUp(body);
  }

  @Public()
  @Post('sign-in')
  @ApiOperation({
    summary: 'Sign in with email and password',
    description:
      'Authenticates with Supabase and returns the application user and token session.',
  })
  @ApiOkResponse({ description: 'User profile and Supabase session' })
  signIn(@Body() body: SignInDto) {
    return this.auth.signIn(body);
  }

  @Post('sign-out')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Sign out and revoke Supabase sessions',
    description:
      'Uses the bearer access token to sign the user out of Supabase.',
  })
  @ApiOkResponse({ description: 'Sign-out result' })
  signOut(@Req() request: Request) {
    const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('Bearer access token required');
    return this.auth.signOut(token);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({
    summary: 'Exchange a refresh token for a new session',
    description:
      'Validates the Supabase refresh token and returns a new access and refresh token session.',
  })
  @ApiOkResponse({ description: 'User profile and refreshed Supabase session' })
  refresh(@Body() body: RefreshTokenDto) {
    return this.auth.refresh(body.refreshToken);
  }
}

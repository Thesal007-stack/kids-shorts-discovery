import { Body, Controller, Get, Post, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import type { AuthUser } from './auth.types';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() body: LoginDto, @Req() req: Request): Promise<{ user: AuthUser }> {
    const user = await this.authService.validateLogin(body.email, body.password);
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err: unknown) => {
        if (err) {
          reject(err);
          return;
        }
        req.session.userId = user.id;
        req.session.save((saveErr: unknown) => {
          if (saveErr) {
            reject(saveErr);
            return;
          }
          resolve();
        });
      });
    });
    return { user };
  }

  @Public()
  @Post('logout')
  async logout(@Req() req: Request): Promise<{ ok: true }> {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err: unknown) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
    return { ok: true };
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser): AuthUser {
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}

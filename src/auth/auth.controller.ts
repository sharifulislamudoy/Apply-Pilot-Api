import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('user')
  async handleUser(@Body() body: { email: string; name?: string; image?: string }) {
    return this.authService.upsertUser(body);
  }

  @Post('link-account')
  async linkAccount(
    @Body()
    body: {
      userId: string;
      provider: string;
      providerAccountId: string;
      type?: string;
      access_token?: string;
      refresh_token?: string;
      expires_at?: number;
      token_type?: string;
      scope?: string;
      id_token?: string;
      session_state?: string;
    },
  ) {
    return this.authService.linkAccount(body);
  }
}
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async upsertUser(data: { email: string; name?: string; image?: string }) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    const isNew = !existing;

    const user = await this.prisma.user.upsert({
      where: { email: data.email },
      update: { name: data.name, image: data.image },
      create: {
        email: data.email,
        name: data.name,
        image: data.image,
        emailVerified: new Date(),
      },
    });

    return { id: user.id, email: user.email, name: user.name, image: user.image, isNew };
  }

  async linkAccount(data: {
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
  }) {
    await this.prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: data.provider,
          providerAccountId: data.providerAccountId,
        },
      },
      update: {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
        token_type: data.token_type,
        scope: data.scope,
        id_token: data.id_token,
        session_state: data.session_state,
      },
      create: {
        userId: data.userId,
        type: data.type ?? 'oauth',
        provider: data.provider,
        providerAccountId: data.providerAccountId,
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
        token_type: data.token_type,
        scope: data.scope,
        id_token: data.id_token,
        session_state: data.session_state,
      },
    });
    return { success: true };
  }

  // optional: find user by id
  async findUserById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}
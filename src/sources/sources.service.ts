import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SourcesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, name: string) {
    return this.prisma.source.create({
      data: { name, userId },
    });
  }

  async findAll(userId: string) {
    return this.prisma.source.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async remove(userId: string, id: string) {
    const source = await this.prisma.source.findUnique({ where: { id } });
    if (!source || source.userId !== userId) throw new ForbiddenException('Access denied');
    return this.prisma.source.delete({ where: { id } });
  }
}
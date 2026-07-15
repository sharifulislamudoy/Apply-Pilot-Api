import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobTitlesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, name: string) {
    return this.prisma.jobTitle.create({
      data: { name, userId },
    });
  }

  async findAll(userId: string) {
    return this.prisma.jobTitle.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async remove(userId: string, id: string) {
    const title = await this.prisma.jobTitle.findUnique({ where: { id } });
    if (!title || title.userId !== userId) throw new ForbiddenException('Access denied');
    return this.prisma.jobTitle.delete({ where: { id } });
  }
}
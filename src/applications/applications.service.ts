import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Helper to find or create a JobTitle for a user.
   * Returns the id of the found/created record, or null if the name is empty.
   */
  private async findOrCreateJobTitle(userId: string, name: string): Promise<string | null> {
    const trimmed = name?.trim();
    if (!trimmed) return null;

    const existing = await this.prisma.jobTitle.findUnique({
      where: {
        userId_name: {
          userId,
          name: trimmed,
        },
      },
      select: { id: true },
    });
    if (existing) return existing.id;

    const created = await this.prisma.jobTitle.create({
      data: {
        name: trimmed,
        userId,
      },
      select: { id: true },
    });
    return created.id;
  }

  /**
   * Helper to find or create a Source for a user.
   * Returns the id of the found/created record, or null if the name is empty.
   */
  private async findOrCreateSource(userId: string, name: string): Promise<string | null> {
    const trimmed = name?.trim();
    if (!trimmed) return null;

    const existing = await this.prisma.source.findUnique({
      where: {
        userId_name: {
          userId,
          name: trimmed,
        },
      },
      select: { id: true },
    });
    if (existing) return existing.id;

    const created = await this.prisma.source.create({
      data: {
        name: trimmed,
        userId,
      },
      select: { id: true },
    });
    return created.id;
  }

  async create(userId: string, dto: CreateApplicationDto) {
    // Resolve job title
    let jobTitleId: string | null = dto.jobTitleId || null;
    let customJobTitle: string | null = dto.customJobTitle || null;

    if (!jobTitleId && customJobTitle) {
      jobTitleId = await this.findOrCreateJobTitle(userId, customJobTitle);
      customJobTitle = null; // clear custom because we now have an ID
    } else if (jobTitleId && customJobTitle) {
      // If both provided, prefer the ID and ignore the custom value
      customJobTitle = null;
    }

    // Resolve source
    let sourceId: string | null = dto.sourceId || null;
    let customSource: string | null = dto.customSource || null;

    if (!sourceId && customSource) {
      sourceId = await this.findOrCreateSource(userId, customSource);
      customSource = null;
    } else if (sourceId && customSource) {
      customSource = null;
    }

    // Compute default nextFollowUpDate if not provided
    let nextFollowUpDate = dto.nextFollowUpDate;
    if (!nextFollowUpDate) {
      const date = dto.applicationDate ? new Date(dto.applicationDate) : new Date();
      date.setDate(date.getDate() + 3);
      nextFollowUpDate = date;
    }

    return this.prisma.jobApplication.create({
      data: {
        userId,
        company: dto.company,
        jobTitleId,
        customJobTitle,
        applicationDate: dto.applicationDate ? new Date(dto.applicationDate) : undefined,
        status: dto.status,
        jobLinks: dto.jobLinks,
        sourceId,
        customSource,
        resumeVersion: dto.resumeVersion,
        coverLetterUsed: dto.coverLetterUsed,
        nextFollowUpDate,
        notes: dto.notes,
        companyLocation: dto.companyLocation,
        salaryRange: dto.salaryRange,
        jobType: dto.jobType,
        workMode: dto.workMode,
        recruiterName: dto.recruiterName,
        recruiterEmail: dto.recruiterEmail,
        expectedSalary: dto.expectedSalary,
        followupSent: dto.followupSent ?? false,
        priority: dto.priority,
        companyWebsite: dto.companyWebsite,
      },
      include: { jobTitle: true, source: true },
    });
  }

  async findAll(userId: string) {
    return this.prisma.jobApplication.findMany({
      where: { userId },
      include: { jobTitle: true, source: true },
      orderBy: { applicationDate: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const app = await this.prisma.jobApplication.findUnique({
      where: { id },
      include: { jobTitle: true, source: true },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (app.userId !== userId) throw new ForbiddenException('Access denied');
    return app;
  }

  async update(userId: string, id: string, dto: UpdateApplicationDto) {
    // Ensure the application exists and belongs to the user
    await this.findOne(userId, id);

    // Resolve job title
    let jobTitleId: string | null = dto.jobTitleId || null;
    let customJobTitle: string | null = dto.customJobTitle || null;

    if (!jobTitleId && customJobTitle) {
      jobTitleId = await this.findOrCreateJobTitle(userId, customJobTitle);
      customJobTitle = null;
    } else if (jobTitleId && customJobTitle) {
      customJobTitle = null;
    } else if (!jobTitleId && !customJobTitle) {
      // Both are absent → clear both fields in DB
      jobTitleId = null;
      customJobTitle = null;
    } else if (jobTitleId && !customJobTitle) {
      customJobTitle = null; // ensure custom is cleared
    }

    // Resolve source
    let sourceId: string | null = dto.sourceId || null;
    let customSource: string | null = dto.customSource || null;

    if (!sourceId && customSource) {
      sourceId = await this.findOrCreateSource(userId, customSource);
      customSource = null;
    } else if (sourceId && customSource) {
      customSource = null;
    } else if (!sourceId && !customSource) {
      sourceId = null;
      customSource = null;
    } else if (sourceId && !customSource) {
      customSource = null;
    }

    return this.prisma.jobApplication.update({
      where: { id },
      data: {
        company: dto.company,
        jobTitleId,
        customJobTitle,
        applicationDate: dto.applicationDate ? new Date(dto.applicationDate) : undefined,
        status: dto.status,
        jobLinks: dto.jobLinks,
        sourceId,
        customSource,
        resumeVersion: dto.resumeVersion,
        coverLetterUsed: dto.coverLetterUsed,
        nextFollowUpDate: dto.nextFollowUpDate ? new Date(dto.nextFollowUpDate) : undefined,
        notes: dto.notes,
        companyLocation: dto.companyLocation,
        salaryRange: dto.salaryRange,
        jobType: dto.jobType,
        workMode: dto.workMode,
        recruiterName: dto.recruiterName,
        recruiterEmail: dto.recruiterEmail,
        expectedSalary: dto.expectedSalary,
        followupSent: dto.followupSent,
        priority: dto.priority,
        companyWebsite: dto.companyWebsite,
      },
      include: { jobTitle: true, source: true },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.jobApplication.delete({ where: { id } });
  }

  async getStats(userId: string) {
    const all = await this.prisma.jobApplication.findMany({
      where: { userId },
      include: { source: true },
    });

    const total = all.length;
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const thisWeek = all.filter((a) => a.applicationDate >= startOfWeek).length;

    const interviews = all.filter((a) =>
      ['HR_INTERVIEW', 'TECHNICAL_INTERVIEW', 'FINAL_INTERVIEW'].includes(a.status),
    ).length;

    const offers = all.filter((a) => ['OFFER_RECEIVED', 'ACCEPTED'].includes(a.status)).length;
    const rejections = all.filter((a) => a.status === 'REJECTED').length;
    const responseRate = total ? Math.round(((interviews + offers + rejections) / total) * 100) : 0;

    const sourceCounts: Record<string, number> = {};
    all.forEach((a) => {
      const key = a.source?.name || a.customSource || 'Other';
      sourceCounts[key] = (sourceCounts[key] || 0) + 1;
    });
    let topSource = 'None';
    let maxCount = 0;
    for (const [name, count] of Object.entries(sourceCounts)) {
      if (count > maxCount) {
        maxCount = count;
        topSource = name;
      }
    }

    const statusDist = all.reduce(
      (acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const monthMap: Record<string, number> = {};
    all.forEach((a) => {
      const month = a.applicationDate.toISOString().slice(0, 7);
      monthMap[month] = (monthMap[month] || 0) + 1;
    });
    const months = Object.keys(monthMap).sort();
    const monthlyTrend = months.map((m) => ({ month: m, count: monthMap[m] }));

    return {
      total,
      thisWeek,
      interviews,
      offers,
      rejections,
      responseRate,
      topSource,
      statusDistribution: statusDist,
      monthlyTrend,
    };
  }
}
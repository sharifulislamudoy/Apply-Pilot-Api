import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleFollowUpReminders() {
    this.logger.log('Running follow-up reminder check...');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const applications = await this.prisma.jobApplication.findMany({
      where: {
        nextFollowUpDate: {
          gte: today,
          lt: tomorrow,
        },
        followupSent: false,
      },
      include: {
        user: true,
        jobTitle: true,
        source: true,
      },
    });

    for (const app of applications) {
      if (app.user.email) {
        await this.mail.sendFollowUpReminder(app.user.email, app);
        await this.prisma.jobApplication.update({
          where: { id: app.id },
          data: { followupSent: true },
        });
        this.logger.log(`Sent reminder for ${app.company} to ${app.user.email}`);
      }
    }
  }
}
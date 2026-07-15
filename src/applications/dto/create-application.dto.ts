import { Status, JobType, WorkMode, Priority } from '@prisma/client';

export class CreateApplicationDto {
  company!: string;
  jobTitleId?: string;
  customJobTitle?: string;
  applicationDate?: Date;
  status?: Status;
  jobLinks?: string;
  sourceId?: string;
  customSource?: string;
  resumeVersion?: string;
  coverLetterUsed?: boolean;
  nextFollowUpDate?: Date;
  notes?: string;
  companyLocation?: string;
  salaryRange?: string;
  jobType?: JobType;
  workMode?: WorkMode;
  recruiterName?: string;
  recruiterEmail?: string;
  expectedSalary?: string;
  followupSent?: boolean;
  priority?: Priority;
  companyWebsite?: string;
}
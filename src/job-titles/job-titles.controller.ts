import { Controller, Post, Get, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JobTitlesService } from './job-titles.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('job-titles')
@UseGuards(JwtAuthGuard)
export class JobTitlesController {
  constructor(private jobTitlesService: JobTitlesService) {}

  @Post()
  create(@Request() req, @Body('name') name: string) {
    return this.jobTitlesService.create(req.user.id, name);
  }

  @Get()
  findAll(@Request() req) {
    return this.jobTitlesService.findAll(req.user.id);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.jobTitlesService.remove(req.user.id, id);
  }
}
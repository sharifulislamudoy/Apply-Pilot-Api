import { Controller, Post, Get, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { SourcesService } from './sources.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('sources')
@UseGuards(JwtAuthGuard)
export class SourcesController {
  constructor(private sourcesService: SourcesService) {}

  @Post()
  create(@Request() req, @Body('name') name: string) {
    return this.sourcesService.create(req.user.id, name);
  }

  @Get()
  findAll(@Request() req) {
    return this.sourcesService.findAll(req.user.id);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.sourcesService.remove(req.user.id, id);
  }
}
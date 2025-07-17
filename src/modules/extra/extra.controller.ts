import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { GetAllExtrasByFilterDTO } from './extra.dto';
import { ExtraService } from './extra.service';

@ApiTags('Extra')
@Controller('extras')
export class ExtraController {
  constructor(protected extraService: ExtraService) {}

  @Get()
  @ApiOperation({ summary: 'get extras by filter' })
  public async getAllExtrasByFilter(
    @Query() dto: GetAllExtrasByFilterDTO,
  ): Promise<HttpResponse> {
    const result = await this.extraService.paginate(dto, dto.filter);

    return {
      success: true,
      data: result,
    };
  }
}

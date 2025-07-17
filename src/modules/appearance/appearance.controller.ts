import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { GetAllAppearancesByFilterDTO } from './appearance.dto';
import { AppearanceService } from './appearance.service';

@ApiTags('Appearance')
@Controller('appearances')
export class AppearanceController {
  constructor(protected appearanceService: AppearanceService) {}

  @Get()
  @ApiOperation({ summary: 'get appearances by filter' })
  public async getAllAppearancesByFilter(
    @Query() dto: GetAllAppearancesByFilterDTO,
  ): Promise<HttpResponse> {
    const result = await this.appearanceService.paginate(dto, dto.filter);

    return {
      success: true,
      data: result,
    };
  }
}

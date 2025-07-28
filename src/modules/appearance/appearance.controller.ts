import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginateAppearancesDTO } from './appearance.dto';
import { AppearanceService } from './appearance.service';

@ApiTags('Appearance')
@Controller('appearances')
export class AppearanceController {
  constructor(protected appearanceService: AppearanceService) {}

  @Get()
  @ApiOperation({ summary: 'get paginated appearances' })
  public async paginateAppearances(
    @Query() dto: PaginateAppearancesDTO,
  ): Promise<HttpResponse> {
    const result = await this.appearanceService.paginate(dto);

    return {
      success: true,
      data: result,
    };
  }
}

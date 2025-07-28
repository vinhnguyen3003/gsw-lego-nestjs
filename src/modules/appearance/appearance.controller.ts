import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import { PaginateAppearancesDTO } from './appearance.dto';
import { AppearanceService } from './appearance.service';
import { AppearanceCategoryService } from './appearance_category.service';

@ApiTags('Appearance')
@Controller('appearances')
export class AppearanceController {
  constructor(
    protected appearanceService: AppearanceService,
    protected appearanceCategoryService: AppearanceCategoryService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'get paginated appearances' })
  public async paginateAppearances(
    @Query() dto: PaginateAppearancesDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.appearanceService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        type: 1,
        categoryId: 1,
        tags: 1,
        image: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Get('categories')
  @ApiOperation({ summary: 'get paginated appearance categories' })
  public async paginateAppearanceCategories(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.appearanceCategoryService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }
}

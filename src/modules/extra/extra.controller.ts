import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import { PaginateExtrasDTO } from './extra.dto';
import { ExtraService } from './extra.service';
import { ExtraCategoryService } from './extra_category.service';

@ApiTags('Extra')
@Controller('extras')
export class ExtraController {
  constructor(
    protected extraService: ExtraService,
    protected extraCategoryService: ExtraCategoryService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'get paginated extras' })
  public async paginateExtras(
    @Query() dto: PaginateExtrasDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.extraService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        categoryId: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Get('categories')
  @ApiOperation({ summary: 'get paginated extra categories' })
  public async paginateExtraCategories(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.extraCategoryService.paginate(dto, {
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

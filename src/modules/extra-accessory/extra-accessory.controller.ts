import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import { PaginateExtraAccessorysDTO } from './extra-accessory.dto';
import { ExtraAccessoryService } from './extra-accessory.service';
import { ExtraAccessoryCategoryService } from './extra-accessory_category.service';

@ApiTags('ExtraAccessory')
@Controller('extra-accessories')
export class ExtraAccessoryController {
  constructor(
    protected extraAccessoryService: ExtraAccessoryService,
    protected extraAccessoryCategoryService: ExtraAccessoryCategoryService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'get paginated extra accessories' })
  public async paginateExtraAccessorys(
    @Query() dto: PaginateExtraAccessorysDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.extraAccessoryService.paginate(dto, {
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
  @ApiOperation({ summary: 'get paginated extra accessory categories' })
  public async paginateExtraAccessoryCategories(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    const paginateResult = await this.extraAccessoryCategoryService.paginate(
      dto,
      {
        select: {
          id: 1,
          name: 1,
        },
      },
    );

    return {
      success: true,
      data: paginateResult,
    };
  }
}

import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { ITEM_TYPES } from '@shared/constants';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import { PaginateItemsDTO } from './item.dto';
import { ItemService } from './item.service';

@ApiTags('Item')
@Controller('items')
export class ItemController {
  constructor(protected itemService: ItemService) {}

  @Get()
  @ApiOperation({ summary: 'get paginated items' })
  public async paginateItems(
    @Query() dto: PaginateItemsDTO,
  ): Promise<HttpResponse> {
    let sortByLanguage = null;

    if (dto.languageCode && dto.orderCode) {
      sortByLanguage = {
        [`metadata.i18n.${dto.languageCode}`]: dto.orderCode,
      };
    }

    const paginateResult = await this.itemService.paginate(dto, {
      sort: sortByLanguage ?? {},
      select: {
        id: 1,
        name: 1,
        type: 1,
        categoryId: 1,
        tag: 1,
        image: 1,
        metadata: 1,
      },
    });

    const rows = paginateResult.rows.map((item) => ({
      ...item.toObject(),
      categoryId: item.categoryId?.[0]?.toString() || null,
    }));

    return {
      success: true,
      data: {
        ...paginateResult,
        rows,
      },
    };
  }

  @Get('categories')
  @ApiOperation({ summary: 'get paginated item categories' })
  public async paginateItemCategories(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({
      type: ITEM_TYPES.CATEGORY,
    });

    const paginateResult = await this.itemService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        metadata: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Get('tags')
  @ApiOperation({ summary: 'get paginated item tags' })
  public async paginateItemTags(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({
      type: ITEM_TYPES.TAG,
    });

    const paginateResult = await this.itemService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        metadata: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }
}

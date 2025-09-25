import {
  CacheService,
  HttpResponse,
  SET_CACHE_POLICY,
  objectHelper,
} from 'mvc-common-toolkit';

import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ItemCategoryService } from '@modules/item-category/item-category.service';

import { CACHE_TTL_1_DAY, INJECTION_TOKEN } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { buildPaginateCacheKey } from '@shared/cache-key';

@ApiTags('Admin Category')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/category')
export class ItemCategoryAdminController {
  constructor(
    protected itemCategoryService: ItemCategoryService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'get paginated item categories' })
  public async paginateItemCategories(
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    const cacheKey = buildPaginateCacheKey(
      'categories',
      dto.filter,
      dto.limit,
      dto.offset,
    );

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: objectHelper.tryParseStringIntoCorrectData(cached),
      };
    }

    const paginateResult = await this.itemCategoryService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        metadata: 1,
      },
    });

    await this.cacheService.set(cacheKey, JSON.stringify(paginateResult), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return { success: true, data: paginateResult };
  }
}

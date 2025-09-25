import {
  CacheService,
  HttpResponse,
  SET_CACHE_POLICY,
  objectHelper,
} from 'mvc-common-toolkit';

import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ItemCategoryService } from '@modules/item-category/item-category.service';

import { INJECTION_TOKEN } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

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
    const paginateResult = await this.itemCategoryService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        metadata: 1,
      },
    });

    return { success: true, data: paginateResult };
  }
}

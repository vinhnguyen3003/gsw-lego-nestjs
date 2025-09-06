import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ItemCategoryService } from '@modules/item-category/item-category.service';

import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

@ApiTags('Admin Category')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/category')
export class ItemCategoryAdminController {
  constructor(protected itemCategoryService: ItemCategoryService) {}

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

    return {
      success: true,
      data: paginateResult,
    };
  }
}

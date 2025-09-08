import { HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ItemService } from '@modules/item/item.service';

import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import {
  generateConflictResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import {
  CreateItemDTO,
  PaginateItemsDTO,
  UpdateItemDTO,
} from '../dtos/item-admin.dto';

@ApiTags('Admin Item')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/items')
export class ItemAdminController {
  constructor(protected itemService: ItemService) {}

  @Get()
  @ApiOperation({ summary: 'get paginated items' })
  public async paginateItems(
    @Query() dto: PaginateItemsDTO,
  ): Promise<HttpResponse> {
    if (dto.keyword) {
      const itemKeywordFilters = this.itemService.getItemFilterByKeyword(
        dto.keyword,
      );

      dto.addFilter({
        $or: itemKeywordFilters,
      });
    }

    const paginateResult = await this.itemService.paginate(dto, {
      select: {
        id: 1,
        name: 1,
        categoryId: 1,
        tagIds: 1,
        image: 1,
        metadata: 1,
        createdAt: 1,
      },
    });

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Get(':itemId/details')
  @ApiOperation({ summary: 'Get item by ID' })
  public async getItem(@Param('itemId') itemId: string): Promise<HttpResponse> {
    const getItemResult = await this.itemService.getById(itemId);
    if (!getItemResult) {
      return generateNotFoundResult('item not found');
    }

    return {
      success: true,
      data: getItemResult,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new item' })
  public async createItem(@Body() dto: CreateItemDTO): Promise<HttpResponse> {
    const existingItem = await this.itemService.getOne({
      name: dto.name,
    });

    if (existingItem) {
      return generateConflictResult('Item already exists');
    }
    const tagIds = dto.tagIds ? [...new Set(dto.tagIds.filter(Boolean))] : [];

    const i18n = {
      en: dto.i18n.en,
      vi: dto.i18n.vi,
    };

    const newItem = await this.itemService.create({
      image: dto.image,
      categoryId: dto.categoryId,
      tagIds,
      name: dto.name,
      metadata: { i18n },
    });

    return {
      success: true,
      data: newItem,
    };
  }

  @Put(':itemId')
  @ApiOperation({ summary: 'Update item by ID' })
  public async updateItem(
    @Param('itemId') itemId: string,
    @Body() dto: UpdateItemDTO,
  ): Promise<HttpResponse> {
    const getItemResult = await this.itemService.getById(itemId);
    if (!getItemResult) {
      return generateNotFoundResult('item not found');
    }

    const tagIds = dto.tagIds
      ? [...new Set(dto.tagIds.filter(Boolean))]
      : getItemResult.tagIds;

    const updatedItem = await this.itemService.updateById(itemId, {
      image: dto.image ?? getItemResult.image,
      categoryId: dto.categoryId ?? getItemResult.categoryId,
      tagIds,
      name: dto.name ?? getItemResult.name,
      metadata: {
        ...getItemResult.metadata,
        i18n: {
          en: dto.i18n?.en ?? getItemResult.metadata?.i18n?.en,
          vi: dto.i18n?.vi ?? getItemResult.metadata?.i18n?.vi,
        },
      },
    });

    return {
      success: true,
      data: updatedItem,
    };
  }

  @Delete(':itemId')
  @ApiOperation({ summary: 'Delete item by ID' })
  public async deleteItem(
    @Param('itemId') itemId: string,
  ): Promise<HttpResponse> {
    await this.itemService.forceDeleteById(itemId);

    return {
      success: true,
    };
  }
}

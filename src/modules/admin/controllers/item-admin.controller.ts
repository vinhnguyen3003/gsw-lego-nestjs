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
import { generateNotFoundResult } from '@shared/utils/operation-result';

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
    const newItem = await this.itemService.create({
      image: dto.image,
      categoryId: dto.categoryId,
      tagIds: dto.tagIds,
      name: dto.name,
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

    const updatedItem = await this.itemService.updateById(itemId, {
      image: dto.image,
      categoryId: dto.categoryId,
      tagId: dto.tagIds,
      name: dto.name,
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

import {
  CacheService,
  HttpResponse,
  SET_CACHE_POLICY,
  objectHelper,
} from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ItemService } from '@modules/item/item.service';

import {
  buildCacheKey,
  buildPaginateCacheKey,
  cacheAllItemsPattern,
} from '@shared/cache-key';
import { CACHE_TTL_1_DAY, INJECTION_TOKEN } from '@shared/constants';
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
  constructor(
    protected itemService: ItemService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated items' })
  public async getItems(
    @Query() query: PaginateItemsDTO,
  ): Promise<HttpResponse> {
    const cacheKey = buildPaginateCacheKey(
      'items',
      query.filter,
      query.limit,
      query.offset,
    );

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: objectHelper.tryParseStringIntoCorrectData(cached),
      };
    }

    const items = await this.itemService.paginate(query, {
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

    await this.cacheService.set(cacheKey, JSON.stringify(items), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return { success: true, data: items };
  }

  @Get(':itemId/details')
  @ApiOperation({ summary: 'Get item by ID' })
  public async getItemById(
    @Param('itemId') itemId: string,
  ): Promise<HttpResponse> {
    const cacheKey = buildCacheKey('items', 'getById', { itemId });

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: objectHelper.tryParseStringIntoCorrectData(cached),
      };
    }

    const item = await this.itemService.getById(itemId);
    if (!item) {
      return generateNotFoundResult('Item not found');
    }

    await this.cacheService.set(cacheKey, JSON.stringify(item), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return { success: true, data: item };
  }

  @Post()
  @ApiOperation({ summary: 'Create new item' })
  public async createItem(@Body() dto: CreateItemDTO): Promise<HttpResponse> {
    const existingItem = await this.itemService.getOne({ name: dto.name });
    if (existingItem) {
      return generateConflictResult('Item already exists');
    }

    const tagIds = dto.tagIds ? [...new Set(dto.tagIds.filter(Boolean))] : [];

    const newItem = await this.itemService.create({
      image: dto.image,
      categoryId: dto.categoryId,
      tagIds,
      name: dto.name,
      metadata: { i18n: dto.i18n },
    });

    await this.cacheService.deleteByPattern(cacheAllItemsPattern);

    return { success: true, data: newItem };
  }

  @Put(':itemId')
  @ApiOperation({ summary: 'Update item by ID' })
  public async updateItemById(
    @Param('itemId') itemId: string,
    @Body() dto: UpdateItemDTO,
  ): Promise<HttpResponse> {
    const item = await this.itemService.getById(itemId);
    if (!item) {
      return generateNotFoundResult('Item not found');
    }

    const tagIds = dto.tagIds
      ? [...new Set(dto.tagIds.filter(Boolean))]
      : item.tagIds;

    const updatedItem = await this.itemService.updateById(itemId, {
      image: dto.image ?? item.image,
      categoryId: dto.categoryId ?? item.categoryId,
      tagIds,
      name: dto.name ?? item.name,
      metadata: {
        ...item.metadata,
        i18n: {
          en: dto.i18n?.en ?? item.metadata?.i18n?.en,
          vi: dto.i18n?.vi ?? item.metadata?.i18n?.vi,
        },
      },
    });

    await this.cacheService.deleteByPattern(cacheAllItemsPattern);

    return { success: true, data: updatedItem };
  }

  @Delete(':itemId')
  @ApiOperation({ summary: 'Delete item by ID' })
  public async deleteItemById(
    @Param('itemId') itemId: string,
  ): Promise<HttpResponse> {
    await this.itemService.deleteById(itemId);

    await this.cacheService.deleteByPattern(cacheAllItemsPattern);

    return { success: true };
  }
}

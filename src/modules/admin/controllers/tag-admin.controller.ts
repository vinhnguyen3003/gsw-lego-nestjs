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

import { ItemTagService } from '@modules/item-tag/item-tag.service';

import {
  buildCacheKey,
  buildPaginateCacheKey,
  cacheAllTagPattern,
} from '@shared/cache-key';
import { CACHE_TTL_1_DAY, ERR_CODE, INJECTION_TOKEN } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import {
  generateConflictResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import {
  CreateTagDTO,
  PaginateTagsDTO,
  UpdateTagDTO,
} from '../dtos/tag-admin.dto';

@ApiTags('Admin Tag')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/tags')
export class TagAdminController {
  constructor(
    protected itemTagService: ItemTagService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all tags by filter' })
  async getAllItemTagsByFilter(
    @Query() dto: PaginateTagsDTO,
  ): Promise<HttpResponse> {
    const cacheKey = buildPaginateCacheKey(
      'tags',
      dto.filter,
      dto.limit,
      dto.offset,
    );

    const cachedData = await this.cacheService.get(cacheKey);
    if (cachedData) {
      return {
        success: true,
        data: objectHelper.tryParseStringIntoCorrectData(cachedData),
      };
    }

    const paginateResult = await this.itemTagService.paginate(dto);

    await this.cacheService.set(cacheKey, JSON.stringify(paginateResult), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return {
      success: true,
      data: paginateResult,
    };
  }

  @Get(':tagId')
  @ApiOperation({ summary: 'Get tag by ID' })
  public async getItem(@Param('tagId') tagId: string): Promise<HttpResponse> {
    const cacheKey = buildCacheKey('tags', 'getById', { tagId });

    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: objectHelper.tryParseStringIntoCorrectData(cached),
      };
    }

    const getItemResult = await this.itemTagService.getById(tagId);
    if (!getItemResult) {
      return generateNotFoundResult('tag not found');
    }

    await this.cacheService.set(cacheKey, JSON.stringify(getItemResult), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_DAY,
    });

    return {
      success: true,
      data: getItemResult,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create new tag' })
  public async createItem(@Body() dto: CreateTagDTO): Promise<HttpResponse> {
    const existingTag = await this.itemTagService.getOne({ name: dto.name });

    if (existingTag) {
      return generateConflictResult(
        'tag already exists',
        ERR_CODE.TAG_ALREADY_EXISTED,
      );
    }

    const categoryIds = dto.categoryIds
      ? [...new Set(dto.categoryIds.filter(Boolean))]
      : [];

    const newTag = await this.itemTagService.create({
      name: dto.name,
      categoryIds,
      metadata: { i18n: dto.i18n },
    });

    await this.cacheService.deleteByPattern(cacheAllTagPattern);

    return {
      success: true,
      data: newTag,
    };
  }

  @Put(':tagId')
  @ApiOperation({ summary: 'Update tag by ID' })
  public async updateTag(
    @Param('tagId') tagId: string,
    @Body() dto: UpdateTagDTO,
  ): Promise<HttpResponse> {
    const tag = await this.itemTagService.getById(tagId);
    if (!tag) {
      return generateNotFoundResult('tag not found');
    }

    const existingTag = await this.itemTagService.getOne({ name: dto.name });
    if (existingTag && existingTag.id !== tagId) {
      return generateConflictResult(
        'tag name already exists',
        ERR_CODE.TAG_ALREADY_EXISTED,
      );
    }

    const categoryIds = dto.categoryIds
      ? [...new Set(dto.categoryIds.filter(Boolean))]
      : tag.categoryIds;

    const updatedTag = await this.itemTagService.updateById(tagId, {
      name: dto.name ?? tag.name,
      categoryIds,
      metadata: {
        ...tag.metadata,
        i18n: {
          en: dto.i18n?.en ?? tag.metadata?.i18n?.en,
          vi: dto.i18n?.vi ?? tag.metadata?.i18n?.vi,
        },
      },
    });

    await this.cacheService.deleteByPattern(cacheAllTagPattern);

    return {
      success: true,
      data: updatedTag,
    };
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Delete tag by ID' })
  public async deleteItem(
    @Param('tagId') tagId: string,
  ): Promise<HttpResponse> {
    const tag = await this.itemTagService.getById(tagId);
    if (!tag) {
      return generateNotFoundResult('tag not found');
    }

    await this.itemTagService.deleteById(tagId);

    await this.cacheService.deleteByPattern(cacheAllTagPattern);

    return {
      success: true,
    };
  }
}

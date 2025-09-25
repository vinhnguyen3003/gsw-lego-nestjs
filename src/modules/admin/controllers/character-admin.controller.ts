import {
  CacheService,
  HttpResponse,
  SET_CACHE_POLICY,
  objectHelper,
} from 'mvc-common-toolkit';

import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CharacterService } from '@modules/character/character.service';

import { buildPaginateCacheKey } from '@shared/cache-key';
import { CACHE_TTL_1_HOUR, INJECTION_TOKEN } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';

import { PaginateCharactersByUserIdDTO } from '../dtos/character-admin.dto';

@ApiTags('Admin Character')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/characters')
export class CharacterAdminController {
  constructor(
    protected characterService: CharacterService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get characters by userId' })
  public async getCharactersByUserId(
    @Query() query: PaginateCharactersByUserIdDTO,
  ): Promise<HttpResponse> {
    const cacheKey = buildPaginateCacheKey(
      'characters',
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

    const paginatedCharacters = await this.characterService.paginate(query);

    const rowsWithItems = await this.characterService.populateManyItemData(
      paginatedCharacters.rows,
    );

    const responseData = {
      ...paginatedCharacters,
      rows: rowsWithItems,
    };

    await this.cacheService.set(cacheKey, JSON.stringify(responseData), {
      policy: SET_CACHE_POLICY.WITH_TTL,
      value: CACHE_TTL_1_HOUR,
    });

    return { success: true, data: responseData };
  }
}

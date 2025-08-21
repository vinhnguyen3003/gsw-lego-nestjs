import { HttpResponse } from 'mvc-common-toolkit';

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CharacterService } from '@modules/character/character.service';

import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';

import { PaginateCharactersByUserIdDTO } from '../dtos/character-admin.dto';

@ApiTags('Admin Character')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/characters')
export class CharacterAdminController {
  constructor(protected characterService: CharacterService) {}

  @Get()
  @ApiOperation({ summary: 'get all characters by userId' })
  public async getAllCharactersByUserId(
    @Query() dto: PaginateCharactersByUserIdDTO,
  ): Promise<HttpResponse> {
    const paginatedResult = await this.characterService.paginate(dto);

    paginatedResult.rows = await Promise.all(
      paginatedResult.rows.map(async (character) => {
        const items = await this.characterService.populateItemData(
          character.metadata,
        );

        return {
          ...character.toObject(),
          items,
        };
      }),
    );

    return {
      success: true,
      data: paginatedResult,
    };
  }
}

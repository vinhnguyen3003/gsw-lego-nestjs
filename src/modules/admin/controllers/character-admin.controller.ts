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
  @ApiOperation({ summary: 'Get characters by userId' })
  public async getCharactersByUserId(
    @Query() query: PaginateCharactersByUserIdDTO,
  ): Promise<HttpResponse> {
    const paginatedCharacters = await this.characterService.paginate(query);

    const rowsWithItems = await Promise.all(
      paginatedCharacters.rows.map(async (character) => {
        const populatedItems = await this.characterService.populateItemData(
          character.metadata,
        );

        return {
          ...character.toObject(),
          items: populatedItems,
        };
      }),
    );

    return {
      success: true,
      data: {
        ...paginatedCharacters,
        rows: rowsWithItems,
      },
    };
  }
}

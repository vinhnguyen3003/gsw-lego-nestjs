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

import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';
import { UserAuthProfile } from '@shared/types';

import {
  CharacterIdDTO,
  CreateCharacterDTO,
  UpdateCharacterDTO,
} from './character.dto';
import { CharacterService } from './character.service';

@ApiTags('Character')
@Controller('characters')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class CharacterController {
  constructor(protected characterService: CharacterService) {}

  @Post()
  @UseCallQueue()
  @ApiOperation({ summary: 'create new character' })
  public createNewCharacter(
    @RequestUser() user: UserAuthProfile,
    @Body() dto: CreateCharacterDTO,
  ): Promise<HttpResponse> {
    return this.characterService.createNewCharacter(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'get all characters by userId' })
  @ApplyRateLimiting()
  public async getAllCharactersByUserId(
    @RequestUser() user: UserAuthProfile,
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({ userId: user.id });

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

  @Put(':characterId')
  @UseCallQueue()
  @ApplyRateLimiting(10)
  @ApiOperation({ summary: 'update character' })
  public updateCharacter(
    @Param() character: CharacterIdDTO,
    @Body() dto: UpdateCharacterDTO,
    @RequestUser() user: UserAuthProfile,
  ): Promise<HttpResponse> {
    return this.characterService.updateCharacter(
      character.characterId,
      dto,
      user.id,
    );
  }

  @Delete(':characterId')
  @UseCallQueue()
  @ApplyRateLimiting(10)
  @ApiOperation({ summary: 'delete character' })
  public deleteCharacter(
    @RequestUser() user: UserAuthProfile,
    @Param() character: CharacterIdDTO,
  ): Promise<HttpResponse> {
    return this.characterService.deleteCharacter(
      character.characterId,
      user.id,
    );
  }

  @Get('details')
  @ApiOperation({ summary: 'View character details' })
  @ApplyRateLimiting()
  public viewCharacterDetails(
    @RequestUser() user: UserAuthProfile,
    @Query() character: CharacterIdDTO,
  ): Promise<HttpResponse> {
    return this.characterService.viewCharacterDetails(
      user.id,
      character.characterId,
    );
  }
}

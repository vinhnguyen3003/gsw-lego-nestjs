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

import { UserDocument } from '@modules/user/user.model';

import { MAX_CHARACTERS_CAN_CREATE } from '@shared/constants';
import { RequestUser } from '@shared/decorators/request-user';
import { AuthGuard } from '@shared/guards/auth.guard';
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
import { ApplyRateLimiting } from '@shared/interceptors/rate-limiting.interceptor';
import { PaginatedDateTimeDTO } from '@shared/models/pagination.dto';

import {
  CharacterIdDTO,
  CreateCharacterDTO,
  UpdateCharacterDTO,
} from './character.dto';
import { CharacterService } from './character.service';

@ApiTags('Character')
@Controller('characters')
@ApiBearerAuth()
export class CharacterController {
  constructor(protected characterService: CharacterService) {}

  @Post()
  @UseCallQueue()
  @ApplyRateLimiting(MAX_CHARACTERS_CAN_CREATE)
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'create new character' })
  public createNewCharacter(
    @RequestUser() user: UserDocument,
    @Body() dto: CreateCharacterDTO,
  ): Promise<HttpResponse> {
    return this.characterService.createNewCharacter(user.id, dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'get all characters by userId' })
  public async getAllCharactersByUserId(
    @RequestUser() user: UserDocument,
    @Query() dto: PaginatedDateTimeDTO,
  ): Promise<HttpResponse> {
    dto.addFilter({ userId: user.id });

    const paginatedResult = await this.characterService.paginate(dto);

    paginatedResult.rows = await Promise.all(
      paginatedResult.rows.map(async (character) => {
        const appearances = await this.characterService.populateAppearanceData(
          character.metadata,
        );

        return {
          ...character.toObject(),
          appearances,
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
  @ApplyRateLimiting(MAX_CHARACTERS_CAN_CREATE)
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'update character' })
  public updateCharacter(
    @Param() character: CharacterIdDTO,
    @Body() dto: UpdateCharacterDTO,
    @RequestUser() user: UserDocument,
  ): Promise<HttpResponse> {
    return this.characterService.updateCharacter(
      character.characterId,
      dto,
      user.id,
    );
  }

  @Delete(':characterId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'delete character' })
  public deleteCharacter(
    @RequestUser() user: UserDocument,
    @Param() character: CharacterIdDTO,
  ): Promise<HttpResponse> {
    return this.characterService.deleteCharacter(
      character.characterId,
      user.id,
    );
  }

  @Get('print')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'print character' })
  public printCharacter(
    @RequestUser() user: UserDocument,
    @Query() character: CharacterIdDTO,
  ): Promise<HttpResponse> {
    return this.characterService.printCharacter(user.id, character.characterId);
  }
}

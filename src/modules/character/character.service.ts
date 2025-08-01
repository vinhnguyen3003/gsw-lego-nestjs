import { Model } from 'mongoose';
import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { AppearanceDocument } from '@modules/appearance/appearance.model';
import { AppearanceService } from '@modules/appearance/appearance.service';

import {
  APP_ACTION,
  ERR_CODE,
  INJECTION_TOKEN,
  MAX_CHARACTERS_CAN_CREATE,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { CharacterMetadata } from '@shared/types';
import {
  generateBadRequestResult,
  generateForbiddenResult,
  generateInternalServerResult,
  generateNotFoundResult,
} from '@shared/utils/operation-result';

import { CreateCharacterDTO, UpdateCharacterDTO } from './character.dto';
import { Character, CharacterDocument } from './character.model';

@Injectable()
export class CharacterService extends BaseCRUDService {
  private readonly logger = new Logger(CharacterService.name);

  constructor(
    @InjectModel(Character.name)
    model: Model<CharacterDocument>,

    @Inject(INJECTION_TOKEN.AUDIT_SERVICE)
    protected auditService: AuditService,

    protected appearanceService: AppearanceService,
  ) {
    super(model);
  }

  public async populateAppearanceData(metadata: CharacterMetadata) {
    if (!metadata) return [];

    const appearanceIds = [
      metadata.skinId,
      metadata.headId,
      metadata.legsId,
      metadata.hatAndHairId,
      metadata.bodyId,
      metadata.extraAccessoryId,
    ].filter(Boolean);

    if (appearanceIds.length === 0) return [];

    const appearances: AppearanceDocument[] =
      await this.appearanceService.getAll(
        {
          _id: { $in: appearanceIds },
        },
        {
          select: {
            id: 1,
            name: 1,
            image: 1,
            type: 1,
          },
        },
      );

    const appearanceMap = new Map(appearances.map((app) => [app.id, app]));

    return [
      appearanceMap.get(metadata.skinId),
      appearanceMap.get(metadata.headId),
      appearanceMap.get(metadata.legsId),
      appearanceMap.get(metadata.hatAndHairId),
      appearanceMap.get(metadata.bodyId),
      appearanceMap.get(metadata.extraAccessoryId),
    ].filter(Boolean);
  }

  public async createNewCharacter(
    userId: string,
    dto: CreateCharacterDTO,
  ): Promise<OperationResult> {
    try {
      const count = await this.count({ userId });
      if (count >= MAX_CHARACTERS_CAN_CREATE) {
        return generateBadRequestResult('maximum number of characters reached');
      }

      const result = await this.create({
        userId: userId,
        name: dto.name,
      });

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog?.(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.CREATE_NEW_CHARACTER,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }

  public async updateCharacter(
    characterId: string,
    dto: UpdateCharacterDTO,
    userId: string,
  ): Promise<OperationResult> {
    try {
      const existingCharacter = await this.getById(characterId);
      if (!existingCharacter) {
        return generateNotFoundResult(
          'character not found',
          ERR_CODE.CHARACTER_NOT_FOUND,
        );
      }

      if (existingCharacter.userId !== userId) {
        return generateForbiddenResult('permission denied');
      }

      const updatedCharacter = await this.updateById(characterId, {
        $set: {
          ...dto,
          metadata: Object.assign(existingCharacter.metadata || {}, dto.data),
        },
      });

      return {
        success: true,
        data: updatedCharacter,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog?.(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.UPDATE_CHARACTER,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }

  public async deleteCharacter(
    characterId: string,
    userId: string,
  ): Promise<OperationResult> {
    try {
      const existingCharacter = await this.getById(characterId);
      if (!existingCharacter) {
        return generateNotFoundResult(
          'character not found',
          ERR_CODE.CHARACTER_NOT_FOUND,
        );
      }

      if (existingCharacter.userId !== userId) {
        return generateForbiddenResult('permission denied');
      }

      await this.deleteById(characterId);

      return {
        success: true,
        message: 'character deleted successfully',
        httpCode: HttpStatus.OK,
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog?.(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.DELETE_CHARACTER,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }

  public async printCharacter(
    userId: string,
    characterId: string,
  ): Promise<OperationResult> {
    try {
      const existingCharacter: CharacterDocument =
        await this.getById(characterId);

      if (!existingCharacter) {
        return generateNotFoundResult(
          'character not found',
          ERR_CODE.CHARACTER_NOT_FOUND,
        );
      }

      if (existingCharacter.userId !== userId) {
        return generateForbiddenResult('permission denied');
      }

      const appearances = await this.populateAppearanceData(
        existingCharacter.metadata,
      );

      return {
        success: true,
        data: {
          ...existingCharacter.toObject(),
          appearances,
        },
      };
    } catch (error) {
      this.logger.error(error.message, error.stack);

      this.auditService.emitLog?.(
        new ErrorLog({
          logId: stringUtils.generateRandomId(),
          message: error.message,
          action: APP_ACTION.PRINT_CHARACTER,
        }),
      );

      return generateInternalServerResult(error.message);
    }
  }
}

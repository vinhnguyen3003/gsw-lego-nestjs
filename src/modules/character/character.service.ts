import { Model } from 'mongoose';
import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  APP_ACTION,
  ERR_CODE,
  INJECTION_TOKEN,
  MAX_CHARACTERS_CAN_CREATE,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import {
  generateBadRequestResult,
  generateForbiddenResult,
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
  ) {
    super(model);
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

      return generateBadRequestResult(error.message);
    }
  }

  public async getAllCharactersByUserId(
    userId: string,
  ): Promise<OperationResult> {
    try {
      const result = await this.getAll({ userId });

      if (!result || result.length === 0) {
        return generateNotFoundResult(
          'no characters found for the specified userId',
        );
      }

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
          action: APP_ACTION.GET_CHARACTER,
        }),
      );

      return generateBadRequestResult(error.message);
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

      if (existingCharacter.userId.toString() !== userId.toString()) {
        return generateForbiddenResult('permission denied');
      }

      const defaultMetadata = {
        skin: null,
        hat_and_hair: null,
        head: null,
        legs: null,
        body: null,
        extra: null,
      };

      const mergedMetadata = {
        ...defaultMetadata,
        ...(dto.metadata || {}),
      };

      const updatedCharacter = await this.updateById(characterId, {
        $set: {
          ...dto,
          metadata: mergedMetadata,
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

      return generateBadRequestResult(error.message);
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

      if (existingCharacter.userId.toString() !== userId.toString()) {
        return generateForbiddenResult('permission denied');
      }

      await this.forceDeleteById(characterId);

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

      return generateBadRequestResult(error.message);
    }
  }

  public async printCharacter(
    userId: string,
    characterId: string,
  ): Promise<OperationResult> {
    try {
      const existingCharacter = await this.getById(characterId);

      if (!existingCharacter) {
        return generateNotFoundResult(
          'character not found',
          ERR_CODE.CHARACTER_NOT_FOUND,
        );
      }

      if (existingCharacter.userId.toString() !== userId.toString()) {
        return generateForbiddenResult('permission denied');
      }

      return {
        success: true,
        data: existingCharacter,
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

      return generateBadRequestResult(error.message);
    }
  }
}

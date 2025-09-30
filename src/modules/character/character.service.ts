import { Model } from 'mongoose';
import {
  AuditService,
  ErrorLog,
  OperationResult,
  stringUtils,
} from 'mvc-common-toolkit';

import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { ItemDocument } from '@modules/item/item.model';
import { ItemService } from '@modules/item/item.service';

import {
  APP_ACTION,
  ERR_CODE,
  INJECTION_TOKEN,
  MAX_CHARACTERS_CAN_CREATE,
} from '@shared/constants';
import { BaseCRUDService } from '@shared/services/base-crud.service';
import { CharacterMetadata } from '@shared/types';
import { extractItemIdsFromMetadata } from '@shared/utils/character';
import {
  generateBadRequestResult,
  generateConflictResult,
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

    protected itemService: ItemService,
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
        return generateBadRequestResult(
          'maximum number of characters reached',
          ERR_CODE.MAX_CHARACTERS_REACHED,
        );
      }

      const existingCharacterName = await this.getOne({
        userId,
        name: dto.name,
      });
      if (existingCharacterName) {
        return generateConflictResult(
          'character name already existed',
          ERR_CODE.CHARACTER_NAME_ALREADY_EXISTED,
        );
      }

      const result = await this.create({
        userId: userId,
        name: dto.name,
        metadata: {
          headId: dto.data.headId ?? null,
          legsId: dto.data.legsId ?? null,
          hatAndHairId: dto.data.hatAndHairId ?? null,
          bodyId: dto.data.bodyId ?? null,
          extraAccessoryId: dto.data.extraAccessoryId ?? null,
        },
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

      if (dto.name && dto.name !== existingCharacter.name) {
        const existingCharacterName = await this.getOne({
          userId,
          name: dto.name,
        });
        if (existingCharacterName) {
          return generateConflictResult(
            'character name already existed',
            ERR_CODE.CHARACTER_NAME_ALREADY_EXISTED,
          );
        }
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

  public async viewCharacterDetails(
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

      const items = await this.populateItemData(existingCharacter.metadata);

      return {
        success: true,
        data: {
          ...existingCharacter.toObject(),
          items,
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

  public async getTotalCharactersByUserId(
    userIds: string[],
  ): Promise<OperationResult> {
    const aggregateResult = await this.model.aggregate([
      {
        $match: { userId: { $in: userIds } },
      },
      {
        $group: {
          _id: '$userId',
          total: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          total: 1,
        },
      },
    ]);

    return {
      success: true,
      data: aggregateResult,
    };
  }

  public async fetchItemsMapByIds(
    ids: string[],
  ): Promise<Map<string, ItemDocument>> {
    if (!ids?.length) return new Map();

    const items: ItemDocument[] = await this.itemService.getAll(
      { _id: { $in: ids } },
      {
        select: {
          id: 1,
          name: 1,
          image: 1,
          type: 1,
          metadata: 1,
          categoryId: 1,
        },
      },
    );

    const itemMap = new Map<string, ItemDocument>();
    for (const item of items) {
      if (item.id) itemMap.set(item.id.toString(), item);
    }

    return itemMap;
  }

  public async populateManyItemData(characters: CharacterDocument[]) {
    if (!characters || characters.length === 0) {
      return characters.map((c) => ({ ...c.toObject(), items: [] }));
    }

    const allItemIds = characters.flatMap((c) =>
      extractItemIdsFromMetadata(c.metadata),
    );
    const uniqueIds = Array.from(new Set(allItemIds));

    if (uniqueIds.length === 0) {
      return characters.map((c) => ({ ...c.toObject(), items: [] }));
    }

    const itemMap = await this.fetchItemsMapByIds(uniqueIds);

    return characters.map((c) => {
      const meta = c.metadata || ({} as CharacterMetadata);
      const populatedItems = [
        itemMap.get(meta.headId),
        itemMap.get(meta.legsId),
        itemMap.get(meta.hatAndHairId),
        itemMap.get(meta.bodyId),
        itemMap.get(meta.extraAccessoryId),
      ].filter(Boolean);

      return {
        ...c.toObject(),
        items: populatedItems,
      };
    });
  }

  public async populateItemData(metadata: CharacterMetadata) {
    if (!metadata) return [];

    const ids = extractItemIdsFromMetadata(metadata);
    if (ids.length === 0) return [];

    const itemMap = await this.fetchItemsMapByIds(ids);

    return [
      itemMap.get(metadata.headId),
      itemMap.get(metadata.legsId),
      itemMap.get(metadata.hatAndHairId),
      itemMap.get(metadata.bodyId),
      itemMap.get(metadata.extraAccessoryId),
    ].filter(Boolean);
  }
}

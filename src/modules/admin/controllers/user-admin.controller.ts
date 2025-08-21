import { keyBy } from 'lodash';
import { HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CharacterService } from '@modules/character/character.service';
import { UpdateUserDTO } from '@modules/user/user.dto';
import { UserDocument } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { ERR_CODE } from '@shared/constants';
import { AdminAuthGuard } from '@shared/guards/admin-auth.guard';
import { generateNotFoundResult } from '@shared/utils/operation-result';
import { extractPublicUserInfo } from '@shared/utils/user';

import { BanUnbanUserDTO, PaginateUsersDTO } from '../dtos/user-admin.dto';
import { UserAdminService } from '../services/user-admin.service';

@ApiTags('Admin User')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/users')
export class UserAdminController {
  constructor(
    protected userService: UserService,
    protected userAdminService: UserAdminService,
    protected characterService: CharacterService,
  ) {}

  @Get()
  public async getListUsers(
    @Query() dto: PaginateUsersDTO,
  ): Promise<HttpResponse> {
    if (dto.keyword) {
      const userKeywordFilters = this.userService.getUserFilterByKeyword(
        dto.keyword,
      );

      dto.addFilter({
        $or: userKeywordFilters,
      });
    }

    const result = await this.userService.paginate(dto);
    const arrayIds = result.rows.map((i) => i.id);

    const getTotalCharactersResult =
      await this.characterService.getTotalCharactersByUserId(arrayIds);

    if (!getTotalCharactersResult.success) {
      return getTotalCharactersResult;
    }

    const countMap = keyBy(getTotalCharactersResult.data, 'userId');

    result.rows = result.rows.map((i: UserDocument) => ({
      user: extractPublicUserInfo(i),
      totalCharacters: countMap[i.id]?.total || 0,
    }));

    return {
      success: true,
      data: result,
    };
  }

  @ApiOperation({ summary: 'view user by id with details' })
  @Get(':userId/details')
  public async viewUserBy(
    @Param('userId') userId: string,
  ): Promise<HttpResponse> {
    const foundUser: UserDocument = await this.userService.getById(userId);
    if (!foundUser) {
      return generateNotFoundResult('user not found', ERR_CODE.USER_NOT_FOUND);
    }

    const userPublicInfo = extractPublicUserInfo(foundUser);

    return {
      success: true,
      data: {
        user: userPublicInfo,
      },
    };
  }

  @ApiOperation({
    summary: 'update user info by id',
  })
  @Put('/:userId')
  public async updateUserInfo(
    @Param('userId') userId: string,
    @Body() dto: UpdateUserDTO,
  ): Promise<HttpResponse> {
    const foundUser = await this.userService.getById(userId);
    if (!foundUser) {
      return generateNotFoundResult('user not found', ERR_CODE.USER_NOT_FOUND);
    }

    await this.userService.updateById(userId, dto);

    return {
      success: true,
    };
  }

  @Post('unban')
  public async unbanUser(@Body() dto: BanUnbanUserDTO): Promise<HttpResponse> {
    return this.userAdminService.unbanUser(dto);
  }

  @Post('ban')
  public async banUser(@Body() dto: BanUnbanUserDTO): Promise<HttpResponse> {
    return this.userAdminService.banUser(dto);
  }
}

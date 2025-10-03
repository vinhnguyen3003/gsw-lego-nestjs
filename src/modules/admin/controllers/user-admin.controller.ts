import { HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CharacterService } from '@modules/character/character.service';
import { OrderService } from '@modules/order/order.service';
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
    protected orderService: OrderService,
  ) {}

  @Get()
  public async getListUsers(
    @Query() query: PaginateUsersDTO,
  ): Promise<HttpResponse> {
    if (query.keyword) {
      const userKeywordFilters = this.userService.getUserFilterByKeyword(
        query.keyword,
      );

      query.addFilter({
        $or: userKeywordFilters,
      });
    }

    const paginatedUsers = await this.userService.paginate(query);

    const userIds = paginatedUsers.rows.map((user) => user.id);
    const userEmails = paginatedUsers.rows.map((user) => user.email);

    const [totalCharactersMap, totalOrdersMap] = await Promise.all([
      this.characterService.getTotalCharactersByUserId(userIds),
      this.orderService.getTotalOrdersByUserEmail(userEmails),
    ]);

    paginatedUsers.rows = paginatedUsers.rows.map((user: UserDocument) => ({
      user: extractPublicUserInfo(user),
      totalCharacters: totalCharactersMap[user.id]?.total || 0,
      totalOrders: totalOrdersMap[user.email]?.total || 0,
    }));

    return {
      success: true,
      data: paginatedUsers,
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

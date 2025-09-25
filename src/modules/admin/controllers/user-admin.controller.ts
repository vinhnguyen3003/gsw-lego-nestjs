import { isMongoId } from 'class-validator';
import { keyBy } from 'lodash';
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
import { UseCallQueue } from '@shared/interceptors/call-queue.interceptor';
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

  @ApiOperation({ summary: 'Get list of users with character count' })
  @Get()
  public async getUsers(
    @Query() query: PaginateUsersDTO,
  ): Promise<HttpResponse> {
    if (query.keyword) {
      query.addFilter({
        $or: this.userService.getUserFilterByKeyword(query.keyword),
      });
    }

    const paginatedUsers = await this.userService.paginate(query);

    const userIds = paginatedUsers.rows.map((user) => user.id);
    const userEmails = paginatedUsers.rows.map((user) => user.email);

    const [totalCharactersResult, totalOrdersResult] = await Promise.all([
      this.characterService.getTotalCharactersByUserId(userIds),
      this.orderService.getTotalOrdersByUserEmail(userEmails),
    ]);

    if (!totalCharactersResult.success) return totalCharactersResult;
    if (!totalOrdersResult.success) return totalOrdersResult;

    const totalCharactersMap = keyBy(totalCharactersResult.data, 'userId');
    const totalOrdersMap = keyBy(totalOrdersResult.data, 'userEmail');

    paginatedUsers.rows = paginatedUsers.rows.map((user: UserDocument) => ({
      user: extractPublicUserInfo(user),
      totalCharacters: totalCharactersMap[user.id]?.total || 0,
      totalOrders: totalOrdersMap[user.email]?.total || 0,
    }));

    return { success: true, data: paginatedUsers };
  }

  @ApiOperation({ summary: 'Get user details by id' })
  @Get(':userId')
  public async getUserDetails(
    @Param('userId') userId: string,
  ): Promise<HttpResponse> {
    if (!isMongoId(userId)) {
      return { success: false, code: ERR_CODE.INVALID_USERID };
    }

    const user: UserDocument = await this.userService.getById(userId);
    if (!user) {
      return generateNotFoundResult('User not found', ERR_CODE.USER_NOT_FOUND);
    }

    return {
      success: true,
      data: { user: extractPublicUserInfo(user) },
    };
  }

  @ApiOperation({ summary: 'Update user info by id' })
  @Put(':userId')
  @UseCallQueue()
  public async updateUser(
    @Param('userId') userId: string,
    @Body() updateUserDto: UpdateUserDTO,
  ): Promise<HttpResponse> {
    if (!isMongoId(userId)) {
      return { success: false, code: ERR_CODE.INVALID_USERID };
    }

    const user: UserDocument = await this.userService.getById(userId);
    if (!user) {
      return generateNotFoundResult('User not found', ERR_CODE.USER_NOT_FOUND);
    }

    await this.userService.updateById(userId, updateUserDto);

    return { success: true };
  }

  @ApiOperation({ summary: 'Unban user' })
  @Post('unban')
  @UseCallQueue()
  public unbanUser(@Body() body: BanUnbanUserDTO): Promise<HttpResponse> {
    return this.userAdminService.unbanUser(body);
  }

  @ApiOperation({ summary: 'Ban user' })
  @Post('ban')
  @UseCallQueue()
  public banUser(@Body() body: BanUnbanUserDTO): Promise<HttpResponse> {
    return this.userAdminService.banUser(body);
  }
}

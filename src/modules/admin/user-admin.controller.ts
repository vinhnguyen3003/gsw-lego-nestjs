import { CacheService, HttpResponse } from 'mvc-common-toolkit';

import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AdminAuthGuard } from '@modules/auth/admin-auth.guard';
import {
  BanUnbanUserDto,
  PaginateUsersDTO,
  UpdateUserDTO,
} from '@modules/user/user.dto';
import { UserDocument, extractPublicUserInfo } from '@modules/user/user.model';
import { UserService } from '@modules/user/user.service';

import { ERR_CODE, INJECTION_TOKEN } from '@shared/constants';

import { UserAdminService } from './user-admin.service';

@ApiTags('admin users')
@ApiBearerAuth()
@UseGuards(AdminAuthGuard)
@Controller('admin/users')
export class UserAdminController {
  constructor(
    protected userService: UserService,
    protected userAdminService: UserAdminService,

    @Inject(INJECTION_TOKEN.REDIS_SERVICE)
    protected cacheService: CacheService,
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

    result.rows = result.rows.map((i: UserDocument) =>
      extractPublicUserInfo(i),
    );

    return {
      success: true,
      data: result,
    };
  }

  @ApiOperation({ summary: 'view user by id with details' })
  @Get('/:userId/view')
  public async viewUserBy(
    @Param('userId') userId: string,
  ): Promise<HttpResponse> {
    const foundUser: UserDocument = await this.userService.getById(userId);
    if (!foundUser) {
      return {
        success: true,
        data: null,
        code: ERR_CODE.USER_NOT_FOUND,
        httpCode: HttpStatus.NOT_FOUND,
      };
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
      return {
        success: false,
        message: 'user not found',
        code: ERR_CODE.USER_NOT_FOUND,
        httpCode: HttpStatus.NOT_FOUND,
      };
    }

    await this.userService.updateById(userId, dto);

    return {
      success: true,
    };
  }

  @Post('unban')
  public async unbanUser(@Body() dto: BanUnbanUserDto): Promise<HttpResponse> {
    return this.userAdminService.unbanUser(dto);
  }

  @Post('ban')
  public async banUser(@Body() dto: BanUnbanUserDto): Promise<HttpResponse> {
    return this.userAdminService.banUser(dto);
  }
}

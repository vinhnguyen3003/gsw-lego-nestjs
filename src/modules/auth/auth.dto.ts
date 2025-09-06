import {
  IsAlphanumeric,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { OperationResult, stringUtils } from 'mvc-common-toolkit';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ERR_CODE, SOCIAL_PROVIDER } from '@shared/constants';
import {
  OnlyTextAndNumbers,
  TrimAndLowercase,
} from '@shared/decorators/sanitize-input';
import { generateBadRequestResult } from '@shared/utils/operation-result';

export class RegisterDTO {
  public validate(): OperationResult {
    if (this.email) {
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
      if (!isEmailValid) {
        return generateBadRequestResult(
          'email is invalid',
          ERR_CODE.INVALID_EMAIL_FORMAT,
        );
      }
    }

    if (this.username) {
      const isUsernameValid = /^[^\d][a-zA-Z0-9_]*$/.test(this.username);
      if (!isUsernameValid) {
        return generateBadRequestResult(
          'username is invalid',
          ERR_CODE.INVALID_USERNAME_FORMAT,
        );
      }
    }

    const errorMsg = stringUtils.validatePasswordStrengthWithMessage(
      this.password,
    );

    if (errorMsg) {
      return generateBadRequestResult(
        errorMsg,
        ERR_CODE.INVALID_PASSWORD_FORMAT,
      );
    }

    return {
      success: true,
    };
  }

  @ApiProperty({
    example: 'abc@gmail.com',
  })
  @MaxLength(100)
  @MinLength(3)
  @IsEmail()
  @TrimAndLowercase()
  email: string;

  @ApiProperty({
    example: 'user123',
  })
  @MinLength(5)
  @MaxLength(30)
  @IsAlphanumeric()
  @TrimAndLowercase()
  @OnlyTextAndNumbers()
  username: string;

  @ApiProperty({
    example: 'Abcd@1234',
  })
  @MinLength(8)
  @MaxLength(60)
  @IsStrongPassword()
  password: string;
}

export class LoginDTO {
  @ApiProperty({
    example: 'user1234 or user@example.com',
    description: 'Username or email used for login',
  })
  @MinLength(5)
  @MaxLength(100)
  @TrimAndLowercase()
  usernameOrEmail: string;

  @ApiProperty({
    example: 'Abcd@1234',
  })
  @MinLength(8)
  @MaxLength(60)
  @IsStrongPassword()
  password: string;
}

export class VerifyAccountDTO {
  @ApiProperty({
    example: 'abc',
  })
  @MinLength(8)
  @MaxLength(255)
  @IsString()
  token: string;
}

export class ForgotPasswordDTO {
  @ApiProperty({
    example: 'abc@gmail.com',
  })
  @MinLength(3)
  @MaxLength(255)
  @IsEmail()
  email: string;
}

export class ChangePasswordDTO {
  public validate(hasPassword: boolean): OperationResult {
    if (hasPassword) {
      if (!this.oldPassword && !this.newPassword) {
        return generateBadRequestResult(
          'old password and new password are required',
          ERR_CODE.NEW_PASSWORD_AND_OLD_PASSWORD_REQUIRED,
        );
      }
      if (this.oldPassword === this.newPassword) {
        return generateBadRequestResult(
          'New password must be different from old password',
          ERR_CODE.PASSWORD_SAME_AS_OLD,
        );
      }
    } else {
      if (!this.newPassword) {
        return generateBadRequestResult(
          'new password is required',
          ERR_CODE.NEW_PASSWORD_REQUIRED,
        );
      }
    }

    return {
      success: true,
    };
  }

  @ApiPropertyOptional({
    example: 'Abcd@1234',
    description: 'Old password (required if hasPassword is true)',
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(60)
  @IsStrongPassword()
  oldPassword: string;

  @ApiPropertyOptional({
    example: '1234@abcd',
    description: 'New password',
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(60)
  @IsStrongPassword()
  newPassword: string;
}

export class ResendEmailDTO {
  @ApiProperty({
    example: 'abc@gmail.com',
  })
  @IsEmail()
  @MinLength(3)
  @MaxLength(255)
  email: string;
}

export class CheckValidationDTO {
  @IsOptional()
  @MaxLength(100)
  @IsEmail()
  @TrimAndLowercase()
  email: string;

  @MinLength(5)
  @MaxLength(30)
  @IsAlphanumeric()
  @TrimAndLowercase()
  @OnlyTextAndNumbers()
  username: string;
}

export class SocialAccountDTO {
  @ApiProperty({
    enum: SOCIAL_PROVIDER,
    description: 'The name of provider',
  })
  @IsEnum(SOCIAL_PROVIDER)
  provider: string;

  @ApiPropertyOptional({
    description: 'The code from provider',
  })
  @IsOptional()
  @IsString()
  code: string;
}

import {
  IsAlphanumeric,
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
  @ApiProperty({
    example: 'Abcd@1234',
    description: 'old password',
  })
  @MinLength(8)
  @MaxLength(60)
  @IsStrongPassword()
  oldPassword: string;

  @ApiProperty({
    example: '1234@abcd',
    description: 'new password',
  })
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

export class AdminLoginDTO {
  @ApiProperty({
    example: 'admin',
  })
  @MinLength(5)
  @MaxLength(100)
  @IsString()
  username: string;

  @ApiProperty({
    example: 'Abcd@1234',
  })
  @MinLength(8)
  @MaxLength(60)
  password: string;
}

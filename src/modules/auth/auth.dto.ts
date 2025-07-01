import {
  IsAlphanumeric,
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { OperationResult, stringUtils } from 'mvc-common-toolkit';

import { HttpStatus } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ERR_CODE } from '@shared/constants';
import {
  OnlyTextAndNumbers,
  TrimAndLowercase,
} from '@shared/decorators/sanitize-input';

import { generateBadRequestResult } from './../../shared/utils/operation-result';

export class RegisterDTO {
  public validate(): OperationResult {
    if (this.email) {
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
      if (!isEmailValid) {
        return generateBadRequestResult(
          'email is invalid',
          { success: false, httpCode: HttpStatus.BAD_REQUEST },
          ERR_CODE.INVALID_EMAIL_FORMAT,
        );
      }
    }

    if (this.username) {
      const isUsernameValid = /^[^\d][a-zA-Z0-9_]*$/.test(this.username);
      if (!isUsernameValid) {
        return generateBadRequestResult(
          'username is invalid',
          { success: false, httpCode: HttpStatus.BAD_REQUEST },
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
        { success: false, httpCode: HttpStatus.BAD_REQUEST },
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

  @ApiProperty({ example: 'John' })
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'First name must contain only letters, spaces, hyphens, or apostrophes',
  })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'Last name must contain only letters, spaces, hyphens, or apostrophes',
  })
  lastName: string;

  @ApiProperty({
    example: '2000-01-01',
    description: 'Birthdate in ISO 8601 format (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  birthdate: string;
}

export class LoginDTO {
  @ApiPropertyOptional({
    example: 'user1234 or user@example.com',
    description: 'Username or email used for login',
  })
  @MinLength(5)
  @MaxLength(100)
  @IsString()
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

export class verifyAccountDTO {
  @ApiProperty({
    example: 'abc',
  })
  @MinLength(8)
  @MaxLength(255)
  token: string;
}

export class ForgotPasswordDTO {
  @ApiProperty({
    example: 'abc@gmail.com',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(255)
  email: string;
}

export class ChangePasswordDTO {
  @ApiProperty({
    example: 'Abcd@1234',
    description: 'old password',
  })
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(60)
  oldPassword: string;

  @ApiProperty({
    example: '1234@abcd',
    description: 'new password',
  })
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(60)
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

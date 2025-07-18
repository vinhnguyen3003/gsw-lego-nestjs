import {
  IsAlphanumeric,
  IsEmail,
  IsOptional,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { OperationResult, stringUtils } from 'mvc-common-toolkit';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ERR_CODE } from '@shared/constants';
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

export class GoogleLoginDTO {
  @ApiProperty({
    example:
      'eyJhbGciOiJSUzI1NiIsImtpZCI6ImEwNmFmMGI2OGEyMTE5ZDY5MmNhYzRhYmY0MTVmZjM3ODgxMzZmNjUiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2NjE5NDMwNjQyMTgtamNzdDlrbTY4b3ZzaGNiMzI1YnFhMWltbzIxMW8wYWQuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2NjE5NDMwNjQyMTgtamNzdDlrbTY4b3ZzaGNiMzI1YnFhMWltbzIxMW8wYWQuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTEwNjMwNTQzOTY4OTMyODA5MjUiLCJoZCI6ImF1Z21lbnRsYWJzLmlvIiwiZW1haWwiOiJoYWlAYXVnbWVudGxhYnMuaW8iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmJmIjoxNjk4NTI3MzA1LCJuYW1lIjoiSGFpIEhhaSIsInBpY3R1cmUiOiJodHRwczovL2xoMy5nb29nbGV1c2VyY29udGVudC5jb20vYS9BQ2c4b2NLeWgtMDc3RW13Tlc2Wi03MHU2VWt0MGtKUHh3MVRsQlBJSS1QOUZLSzM9czk2LWMiLCJnaXZlbl9uYW1lIjoiSGFpIiwiZmFtaWx5X25hbWUiOiJIYWkiLCJsb2NhbGUiOiJlbi1HQiIsImlhdCI6MTY5ODUyNzYwNSwiZXhwIjoxNjk4NTMxMjA1LCJqdGkiOiJlZGFlMTAwMmZkMjVhMmJmZjQ4ZWY2ZDU3NzE1MGJmZGU3YzFlODU1In0.cufPTbGfqDAl8mtguAw0rY5eIOoMAJqoUNFVfQlgYby-pR_88Ju2Y1zyChuIbVN3Ug-If0Q-KT8vXQNhLKSgLKII3UrRu7RMSfv8_FC1EWzYrjmHu7Pk7m43EALsD3pLt9saUzf3po5kSnszgeev_v9dqudf0Pqa1G4aAxAbKLf86qh3tJJGyE8V0l65pzMO_MSiWWPgHk5-EOKKaTr7ey3aND1m0jF7_F-sBS3ADbnQLlDM1-5DppUMM4VFBFyh_1ZvkxytNvKf-SF0uBD2Ul3TGg4E2zSUwgtFKjdx6FKU8sQ8PgTlzpXsVFlbqPqFEMgZYsFOvu_vTLrplYsRW',
  })
  @IsString()
  credential: string;

  @ApiPropertyOptional({
    example: '2f840db725223d7',
  })
  @IsOptional()
  @IsString()
  g_csrf_token?: string;
}

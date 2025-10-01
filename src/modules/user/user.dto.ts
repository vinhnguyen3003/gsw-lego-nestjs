import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { OperationResult } from 'mvc-common-toolkit';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { ERR_CODE, USER_LABEL } from '@shared/constants';
import { OnlyTextAndNumbers } from '@shared/decorators/sanitize-input';
import { generateBadRequestResult } from '@shared/utils/operation-result';
import { isValidDate } from '@shared/utils/validation';

export class UpdateUserDTO {
  public validate(): OperationResult {
    if (this.birthdate && !isValidDate(this.birthdate)) {
      return generateBadRequestResult(
        'birthdate is invalid',
        ERR_CODE.BIRTHDATE_INVALID,
      );
    }

    return {
      success: true,
    };
  }

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'First name must contain only letters, spaces, hyphens, or apostrophes',
  })
  firstName: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @MinLength(2)
  @MaxLength(30)
  @Matches(/^[a-zA-ZÀ-ỹ\s\-']+$/, {
    message:
      'Last name must contain only letters, spaces, hyphens, or apostrophes',
  })
  lastName: string;

  @ApiPropertyOptional({
    example: '2000-01-01',
    description: 'Birthdate in ISO 8601 format (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  birthdate: string;

  @ApiPropertyOptional({ example: 'Vietnam' })
  @IsOptional()
  @IsString()
  country: string;

  @ApiPropertyOptional({ example: '106 Nguyen Van Dau, phuong Gia Dinh' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  location: string;

  @ApiPropertyOptional({
    example: '0901234567',
    description: 'Phone number',
  })
  @IsOptional()
  phone: string;

  @ApiPropertyOptional({ example: USER_LABEL.NEW })
  @IsOptional()
  @IsString()
  @IsEnum(USER_LABEL)
  @OnlyTextAndNumbers({
    includeWhitespaces: true,
    onlyASCII: true,
    throwOnError: true,
    allowedSymbols: false,
  })
  label: USER_LABEL;
}

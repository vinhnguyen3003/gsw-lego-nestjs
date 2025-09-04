import { IsString, MaxLength, MinLength } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TrimAndLowercase } from '@shared/decorators/sanitize-input';

export class AdminLoginDTO {
  @ApiProperty({
    example: 'admin',
  })
  @MinLength(5)
  @MaxLength(100)
  @IsString()
  @TrimAndLowercase()
  username: string;

  @ApiProperty({
    example: 'Abcd@1234',
  })
  @MinLength(8)
  @MaxLength(60)
  password: string;
}

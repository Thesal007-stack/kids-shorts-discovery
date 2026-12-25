import { IsOptional, IsString, MaxLength } from 'class-validator';

export class IgnoreTopicDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

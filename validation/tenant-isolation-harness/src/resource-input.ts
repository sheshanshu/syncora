import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Length,
  Matches, Max, Min, ValidateIf, ValidateNested,
} from 'class-validator';

export class ResourceInput {
  @IsString()
  @Matches(/^[a-z][a-z0-9-]{0,47}$/)
  id!: string;

  @IsString()
  @Length(1, 100)
  name!: string;

  @IsOptional()
  @IsString()
  @Length(0, 400)
  description?: string | null;
}

export class ChildInput {
  @IsString()
  @Matches(/^[a-z][a-z0-9-]{0,47}$/)
  id!: string;

  @IsString()
  @Length(1, 100)
  name!: string;
}

export class ResourcePatch {
  @ValidateIf((_object: ResourcePatch, value: unknown) => value !== undefined)
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(0, 400)
  description?: string | null;
}

export class ListQuery {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  childName?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize = 20;
}

class RenameItem {
  @IsString()
  @Matches(/^[a-z][a-z0-9-]{0,47}$/)
  id!: string;

  @IsString()
  @Length(1, 100)
  name!: string;
}

export class RenameBatch {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => RenameItem)
  items!: RenameItem[];
}

import { IsString, IsNotEmpty, IsNumber, IsInt, IsMongoId, IsOptional, IsBoolean, Min } from 'class-validator';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsNumber({}, { message: 'El precio debe ser un número' })
  @Min(0.01, { message: 'El precio debe ser mayor a 0' })
  precio: number;

  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock debe ser mayor o igual a 0' })
  stock: number;

  @IsMongoId({ message: 'La categoría debe ser un ObjectId válido' })
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  categoria: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
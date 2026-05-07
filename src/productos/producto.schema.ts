import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Categoria } from '../categorias/categoria.schema';

export type ProductoDocument = HydratedDocument<Producto>;

@Schema({ timestamps: true })
export class Producto {
  @Prop({ required: true, unique: true, trim: true })
  nombre: string;

  @Prop({ required: true, min: 0.01 })
  precio: number;

  @Prop({ required: true, min: 0, type: Number })
  stock: number;

  @Prop({ type: Types.ObjectId, ref: Categoria.name, required: true })
  categoria: Types.ObjectId;

  @Prop({ default: true })
  activo: boolean;
}

export const ProductoSchema = SchemaFactory.createForClass(Producto);
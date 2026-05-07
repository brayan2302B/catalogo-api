import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Producto, ProductoSchema } from './producto.schema';
import { ProductosService } from './productos.service';
import { ProductosController } from './productos.controller';
import { CategoriasModule } from '../categorias/categorias.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Producto.name, schema: ProductoSchema }]),
    CategoriasModule,
  ],
  controllers: [ProductosController],
  providers: [ProductosService],
  exports: [MongooseModule],
})
export class ProductosModule {}
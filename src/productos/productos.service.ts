import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Producto, ProductoDocument } from './producto.schema';
import { Categoria, CategoriaDocument } from '../categorias/categoria.schema';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

@Injectable()
export class ProductosService {
  constructor(
    @InjectModel(Producto.name)  private productoModel: Model<ProductoDocument>,
    @InjectModel(Categoria.name) private categoriaModel: Model<CategoriaDocument>,
  ) {}

  private validarId(id: string) {
    if (!isValidObjectId(id))
      throw new BadRequestException(`El id "${id}" no es un ObjectId válido`);
  }

  private async validarCategoria(id: string) {
    this.validarId(id);
    const cat = await this.categoriaModel.findById(id);
    if (!cat) throw new NotFoundException(`La categoría con id ${id} no existe`);
  }

  async create(dto: CreateProductoDto) {
    await this.validarCategoria(dto.categoria);
    const existe = await this.productoModel.findOne({ nombre: dto.nombre });
    if (existe) throw new ConflictException(`Ya existe un producto con el nombre "${dto.nombre}"`);
    return (await new this.productoModel(dto).save()).populate('categoria', 'nombre descripcion');
  }

  async findAll(incluirInactivos = false, categoriaId?: string) {
    const filtro: any = {};
    if (!incluirInactivos) filtro.activo = true;
    if (categoriaId) {
      this.validarId(categoriaId);
      filtro.categoria = categoriaId;
    }
    return this.productoModel.find(filtro).populate('categoria', 'nombre descripcion');
  }

  async findOne(id: string) {
    this.validarId(id);
    const p = await this.productoModel.findById(id).populate('categoria', 'nombre descripcion');
    if (!p) throw new NotFoundException(`El producto con id ${id} no existe`);
    return p;
  }

  async update(id: string, dto: UpdateProductoDto) {
    this.validarId(id);
    if (dto.categoria) await this.validarCategoria(dto.categoria);
    if (dto.nombre) {
      const dup = await this.productoModel.findOne({ nombre: dto.nombre, _id: { $ne: id } });
      if (dup) throw new ConflictException(`Ya existe un producto con el nombre "${dto.nombre}"`);
    }
    const actualizado = await this.productoModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('categoria', 'nombre descripcion');
    if (!actualizado) throw new NotFoundException(`El producto con id ${id} no existe`);
    return actualizado;
  }

  async desactivar(id: string) {
    this.validarId(id);
    const p = await this.productoModel
      .findByIdAndUpdate(id, { activo: false }, { new: true })
      .populate('categoria', 'nombre descripcion');
    if (!p) throw new NotFoundException(`El producto con id ${id} no existe`);
    return p;
  }

  async remove(id: string) {
    this.validarId(id);
    const p = await this.productoModel.findByIdAndDelete(id);
    if (!p) throw new NotFoundException(`El producto con id ${id} no existe`);
  }
}
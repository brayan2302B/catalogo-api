import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Categoria, CategoriaDocument } from './categoria.schema';
import { Producto, ProductoDocument } from '../productos/producto.schema';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(
    @InjectModel(Categoria.name) private categoriaModel: Model<CategoriaDocument>,
    @InjectModel(Producto.name)  private productoModel: Model<ProductoDocument>,
  ) {}

  private validarId(id: string) {
    if (!isValidObjectId(id))
      throw new BadRequestException(`El id "${id}" no es un ObjectId válido`);
  }

  async create(dto: CreateCategoriaDto) {
    const existe = await this.categoriaModel.findOne({ nombre: dto.nombre });
    if (existe) throw new ConflictException(`Ya existe una categoría con el nombre "${dto.nombre}"`);
    return new this.categoriaModel(dto).save();
  }

  async findAll() {
    return this.categoriaModel.find();
  }

  async findOne(id: string) {
    this.validarId(id);
    const cat = await this.categoriaModel.findById(id);
    if (!cat) throw new NotFoundException(`La categoría con id ${id} no existe`);
    return cat;
  }

  async update(id: string, dto: UpdateCategoriaDto) {
    this.validarId(id);
    if (dto.nombre) {
      const dup = await this.categoriaModel.findOne({ nombre: dto.nombre, _id: { $ne: id } });
      if (dup) throw new ConflictException(`Ya existe una categoría con el nombre "${dto.nombre}"`);
    }
    const actualizada = await this.categoriaModel.findByIdAndUpdate(id, dto, { new: true });
    if (!actualizada) throw new NotFoundException(`La categoría con id ${id} no existe`);
    return actualizada;
  }

  async remove(id: string) {
    this.validarId(id);
    const cat = await this.categoriaModel.findById(id);
    if (!cat) throw new NotFoundException(`La categoría con id ${id} no existe`);

    const total = await this.productoModel.countDocuments({ categoria: id });
    if (total > 0)
      throw new ConflictException(
        `No se puede eliminar "${cat.nombre}" porque tiene ${total} producto(s) asociado(s)`
      );

    await this.categoriaModel.findByIdAndDelete(id);
  }
}
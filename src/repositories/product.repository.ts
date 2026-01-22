import { Product } from '../entities/product.entity';
import { BaseRepository } from './base.repository';

export class ProductRepository extends BaseRepository<Product> {
  constructor() {
    super(Product);
  }

  async findByName(name: string): Promise<Product | null> {
    return this.findOne({ name });
  }

  async findActive(): Promise<Product[]> {
    return this.findBy({ isActive: true });
  }

  async findInStock(): Promise<Product[]> {
    return this.repository.createQueryBuilder('product')
      .where('product.stock > 0')
      .andWhere('product.isActive = :isActive', { isActive: true })
      .getMany();
  }
}

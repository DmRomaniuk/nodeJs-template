import { ProductRepository } from '../repositories/product.repository';
import { CreateProductDto, UpdateProductDto } from '../schemas/product.schema';
import { Product } from '../entities/product.entity';
import { HttpError } from '../utils/httpError';

export class ProductService {
  private productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getAllProducts(): Promise<Product[]> {
    return this.productRepository.findAll();
  }

  async getActiveProducts(): Promise<Product[]> {
    return this.productRepository.findActive();
  }

  async getProductById(id: string): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new HttpError(404, 'Product not found');
    }
    return product;
  }

  async createProduct(productData: CreateProductDto): Promise<Product> {
    return this.productRepository.create(productData);
  }

  async updateProduct(id: string, productData: UpdateProductDto): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new HttpError(404, 'Product not found');
    }

    const updatedProduct = await this.productRepository.update(id, productData);
    if (!updatedProduct) {
      throw new HttpError(500, 'Failed to update product');
    }
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new HttpError(404, 'Product not found');
    }

    const deleted = await this.productRepository.delete(id);
    if (!deleted) {
      throw new HttpError(500, 'Failed to delete product');
    }
  }
}

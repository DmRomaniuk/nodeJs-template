import { AppDataSource } from '../data-source';
import { Product } from '../entities/product.entity';

export const seedProducts = async () => {
  const productRepository = AppDataSource.getRepository(Product);

  // Check if products already exist
  const existingProducts = await productRepository.count();
  if (existingProducts > 0) {
    console.log('Products already seeded, skipping...');
    return;
  }

  const products = [
    {
      name: 'Laptop',
      description: 'High-performance laptop for professionals',
      price: 1299.99,
      stock: 15,
      isActive: true,
    },
    {
      name: 'Wireless Mouse',
      description: 'Ergonomic wireless mouse with precision tracking',
      price: 29.99,
      stock: 50,
      isActive: true,
    },
    {
      name: 'Mechanical Keyboard',
      description: 'RGB mechanical keyboard with tactile switches',
      price: 149.99,
      stock: 30,
      isActive: true,
    },
    {
      name: 'USB-C Hub',
      description: '7-in-1 USB-C hub with multiple ports',
      price: 49.99,
      stock: 25,
      isActive: true,
    },
    {
      name: 'Monitor Stand',
      description: 'Adjustable monitor stand with storage',
      price: 79.99,
      stock: 20,
      isActive: true,
    },
  ];

  for (const productData of products) {
    const product = productRepository.create(productData);
    await productRepository.save(product);
  }

  console.log(`✅ Seeded ${products.length} products`);
};

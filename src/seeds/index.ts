import 'reflect-metadata';
import { config } from 'dotenv';
import { AppDataSource } from '../data-source';
import { seedUsers } from './user.seed';
import { seedProducts } from './product.seed';

config();

const runSeeders = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    await AppDataSource.initialize();
    console.log('✅ Database connected\n');

    await seedUsers();
    await seedProducts();

    console.log('\n🎉 Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

runSeeders();

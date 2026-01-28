import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';

export const seedUsers = async () => {
  const userRepository = AppDataSource.getRepository(User);

  // Check if users already exist
  const existingUsers = await userRepository.count();
  if (existingUsers > 0) {
    console.log('Users already seeded, skipping...');
    return;
  }

  const users = [
    {
      email: 'john.doe@example.com',
      name: 'John Doe',
      age: 30,
    },
    {
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      age: 28,
    },
    {
      email: 'bob.johnson@example.com',
      name: 'Bob Johnson',
      age: 35,
    },
  ];

  for (const userData of users) {
    const user = userRepository.create(userData);
    await userRepository.save(user);
  }

  console.log(`✅ Seeded ${users.length} users`);
};

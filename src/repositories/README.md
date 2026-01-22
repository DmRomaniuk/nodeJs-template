# Repositories

Repositories handle all database operations. They provide an abstraction layer between the database and business logic, using TypeORM for data access.

## Responsibility

- Execute database queries
- Handle TypeORM operations
- Provide CRUD operations
- Return raw data (no business logic)
- Handle database-level errors

## Structure

```typescript
import { Repository } from 'typeorm';
import { AppDataSource } from '../data-source';
import { Entity } from '../entities/entity.entity';

export class ExampleRepository {
  private repository: Repository<Entity>;

  constructor() {
    this.repository = AppDataSource.getRepository(Entity);
  }

  async findAll(): Promise<Entity[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<Entity | null> {
    return this.repository.findOneBy({ id });
  }

  async create(data: Partial<Entity>): Promise<Entity> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async update(id: string, data: Partial<Entity>): Promise<Entity | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== 0;
  }
}
```

## Best Practices

1. **No business logic** - Repositories only handle data access
2. **Return null, not errors** - Let services handle not-found scenarios
3. **Use TypeORM methods** - Leverage QueryBuilder for complex queries
4. **Consistent naming** - Use `findAll`, `findById`, `create`, `update`, `delete`
5. **Type safety** - Use proper TypeScript types
6. **Transactions** - Use transactions for multi-step operations

## User Repository

### `user.repository.ts`

Handles all database operations for User entity.

#### Methods

**`findAll()`**
```typescript
async findAll(): Promise<User[]>
```
- Returns all users from database
- Uses TypeORM `find()` method

**`findById(id: string)`**
```typescript
async findById(id: string): Promise<User | null>
```
- Finds user by UUID
- Returns null if not found
- Uses TypeORM `findOneBy()`

**`findByEmail(email: string)`**
```typescript
async findByEmail(email: string): Promise<User | null>
```
- Finds user by email address
- Used for uniqueness validation
- Returns null if not found

**`create(userData: Partial<User>)`**
```typescript
async create(userData: Partial<User>): Promise<User>
```
- Creates new user entity
- Saves to database
- Returns created user with generated ID

**`update(id: string, userData: Partial<User>)`**
```typescript
async update(id: string, userData: Partial<User>): Promise<User | null>
```
- Updates user by ID
- Returns updated user or null

**`delete(id: string)`**
```typescript
async delete(id: string): Promise<boolean>
```
- Deletes user by ID
- Returns true if deleted, false if not found

## TypeORM Query Methods

### Basic Queries

```typescript
// Find all
await this.repository.find();

// Find with conditions
await this.repository.find({ where: { isActive: true } });

// Find one
await this.repository.findOne({ where: { email: 'test@example.com' } });

// Find by ID
await this.repository.findOneBy({ id: '123' });

// Count
await this.repository.count();
```

### Advanced Queries

```typescript
// With relations
await this.repository.find({
  relations: ['profile', 'posts'],
  where: { isActive: true }
});

// With select specific fields
await this.repository.find({
  select: ['id', 'name', 'email']
});

// With order
await this.repository.find({
  order: { createdAt: 'DESC' }
});

// With pagination
await this.repository.find({
  skip: 10,
  take: 10
});
```

### Query Builder

For complex queries, use QueryBuilder:

```typescript
async findActiveUsersWithPosts(): Promise<User[]> {
  return this.repository
    .createQueryBuilder('user')
    .leftJoinAndSelect('user.posts', 'post')
    .where('user.isActive = :active', { active: true })
    .andWhere('post.published = :published', { published: true })
    .orderBy('user.createdAt', 'DESC')
    .getMany();
}
```

## Creating a New Repository

```typescript
import { Repository } from 'typeorm';
import { AppDataSource } from '../data-source';
import { Your } from '../entities/your.entity';

export class YourRepository {
  private repository: Repository<Your>;

  constructor() {
    this.repository = AppDataSource.getRepository(Your);
  }

  async findAll(): Promise<Your[]> {
    return this.repository.find();
  }

  async findById(id: string): Promise<Your | null> {
    return this.repository.findOneBy({ id });
  }

  async findByField(field: string, value: any): Promise<Your | null> {
    return this.repository.findOne({ where: { [field]: value } });
  }

  async create(data: Partial<Your>): Promise<Your> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async update(id: string, data: Partial<Your>): Promise<Your | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== 0;
  }
}
```

## Transactions

For operations that require multiple database changes:

```typescript
import { AppDataSource } from '../data-source';

async transferOwnership(fromUserId: string, toUserId: string, itemId: string) {
  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Remove from old owner
    await queryRunner.manager.update(Item, itemId, { ownerId: null });
    
    // Add to new owner
    await queryRunner.manager.update(Item, itemId, { ownerId: toUserId });
    
    // Log the transfer
    await queryRunner.manager.save(TransferLog, {
      fromUserId,
      toUserId,
      itemId,
    });

    await queryRunner.commitTransaction();
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}
```

## Custom Queries

For raw SQL (use sparingly):

```typescript
async getUserStats(userId: string): Promise<any> {
  return this.repository.query(
    `SELECT COUNT(*) as post_count, AVG(views) as avg_views
     FROM posts
     WHERE user_id = $1`,
    [userId]
  );
}
```

## Testing Repositories

Repositories should be tested with integration tests using a test database:

```typescript
describe('UserRepository', () => {
  let repository: UserRepository;

  beforeAll(async () => {
    await AppDataSource.initialize();
    repository = new UserRepository();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  it('should create and find user', async () => {
    const user = await repository.create({
      email: 'test@example.com',
      name: 'Test User',
    });

    const found = await repository.findById(user.id);
    expect(found).toBeDefined();
    expect(found?.email).toBe('test@example.com');
  });
});
```

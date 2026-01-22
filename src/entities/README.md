# Entities

Entities are TypeORM models that represent database tables. They define the structure of your data and relationships between tables.

## Responsibility

- Define database table structure
- Define column types and constraints
- Define relationships with other entities
- Provide type safety for database operations

## Structure

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('table_name')
export class EntityName {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fieldName: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## Best Practices

1. **Use decorators** - Use TypeORM decorators for columns and relationships
2. **UUID for IDs** - Use UUID instead of auto-increment for distributed systems
3. **Add timestamps** - Always include `createdAt` and `updatedAt`
4. **Descriptive names** - Use clear, descriptive names for entities and columns
5. **Validation** - Don't add validation logic here (use schemas instead)
6. **Disable strict initialization** - TypeORM populates fields, so disable `strictPropertyInitialization`

## User Entity

### `user.entity.ts`

Represents the `users` table in the database.

#### Fields

**`id`** - `string` (UUID)
- Primary key
- Auto-generated UUID
- Decorator: `@PrimaryGeneratedColumn('uuid')`

**`email`** - `string`
- User's email address
- Must be unique
- Decorator: `@Column({ unique: true })`

**`name`** - `string`
- User's full name
- Required field
- Decorator: `@Column()`

**`age`** - `number` (optional)
- User's age
- Optional field
- Decorator: `@Column({ nullable: true })`

**`createdAt`** - `Date`
- Timestamp when user was created
- Auto-generated
- Decorator: `@CreateDateColumn()`

**`updatedAt`** - `Date`
- Timestamp when user was last updated
- Auto-updated
- Decorator: `@UpdateDateColumn()`

## TypeORM Decorators

### Entity Decorator

```typescript
@Entity('users')  // Table name in database
export class User { }
```

### Column Decorators

```typescript
// Simple column
@Column()
name: string;

// Column with options
@Column({ type: 'varchar', length: 255, nullable: true })
description: string;

// Unique column
@Column({ unique: true })
email: string;

// Default value
@Column({ default: false })
isActive: boolean;

// Enum column
@Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
role: UserRole;
```

### Primary Key

```typescript
// Auto-increment ID
@PrimaryGeneratedColumn()
id: number;

// UUID
@PrimaryGeneratedColumn('uuid')
id: string;

// Custom primary key
@PrimaryColumn()
customId: string;
```

### Date Columns

```typescript
// Auto-created timestamp
@CreateDateColumn()
createdAt: Date;

// Auto-updated timestamp
@UpdateDateColumn()
updatedAt: Date;

// Custom date column
@Column({ type: 'timestamp' })
customDate: Date;
```

## Relationships

### One-to-Many

```typescript
@Entity('users')
export class User {
  @OneToMany(() => Post, post => post.user)
  posts: Post[];
}

@Entity('posts')
export class Post {
  @ManyToOne(() => User, user => user.posts)
  user: User;

  @Column()
  userId: string;
}
```

### Many-to-Many

```typescript
@Entity('users')
export class User {
  @ManyToMany(() => Role)
  @JoinTable()
  roles: Role[];
}

@Entity('roles')
export class Role {
  @ManyToMany(() => User)
  users: User[];
}
```

### One-to-One

```typescript
@Entity('users')
export class User {
  @OneToOne(() => Profile)
  @JoinColumn()
  profile: Profile;
}

@Entity('profiles')
export class Profile {
  @OneToOne(() => User, user => user.profile)
  user: User;
}
```

## Creating a New Entity

```typescript
import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn 
} from 'typeorm';

@Entity('your_table_name')
export class YourEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  requiredField: string;

  @Column({ nullable: true })
  optionalField?: string;

  @Column({ unique: true })
  uniqueField: string;

  @Column({ default: 'default_value' })
  fieldWithDefault: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## Column Types

Common TypeORM column types:

```typescript
// String types
@Column('varchar')
name: string;

@Column('text')
description: string;

// Number types
@Column('int')
age: number;

@Column('decimal', { precision: 10, scale: 2 })
price: number;

// Boolean
@Column('boolean')
isActive: boolean;

// Date/Time
@Column('timestamp')
eventTime: Date;

@Column('date')
birthDate: string;

// JSON
@Column('jsonb')
metadata: object;

// Array (PostgreSQL)
@Column('text', { array: true })
tags: string[];
```

## Migrations

After creating or modifying entities, generate migrations:

```bash
npm run typeorm migration:generate -- -n CreateUserTable
npm run typeorm migration:run
```

## Advanced Features

### Computed Columns

```typescript
@Entity('users')
export class User {
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  // Virtual property (not in database)
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
```

### Indexes

```typescript
@Entity('users')
@Index(['email', 'name'])  // Composite index
export class User {
  @Column()
  @Index()  // Single column index
  email: string;

  @Column()
  name: string;
}
```

### Soft Delete

```typescript
@Entity('users')
export class User {
  @DeleteDateColumn()
  deletedAt?: Date;
}

// Usage
await userRepository.softDelete(id);
await userRepository.restore(id);
```

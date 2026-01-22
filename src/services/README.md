# Services

Services contain the business logic of the application. They orchestrate data flow between controllers and repositories, perform validation, and implement business rules.

## Responsibility

- Implement business logic
- Validate business rules
- Coordinate between multiple repositories
- Transform data for presentation
- Throw appropriate errors

## Structure

```typescript
export class ExampleService {
  private exampleRepository: ExampleRepository;

  constructor() {
    this.exampleRepository = new ExampleRepository();
  }

  async methodName(params: any): Promise<ReturnType> {
    // Business logic here
    const result = await this.exampleRepository.method(params);
    return result;
  }
}
```

## Best Practices

1. **Single Responsibility** - Each service handles one domain entity
2. **No HTTP concerns** - Services shouldn't know about requests/responses
3. **Throw HttpError** - Use custom HttpError for business logic violations
4. **Validation** - Perform business rule validation here
5. **Transactions** - Handle database transactions in services
6. **Reusability** - Write methods that can be reused by multiple controllers

## User Service

### `user.service.ts`

Handles all user-related business logic.

#### Methods

**`getAllUsers()`**
```typescript
async getAllUsers(): Promise<User[]>
```
- Retrieves all users from repository
- No special business logic required

**`getUserById(id: string)`**
```typescript
async getUserById(id: string): Promise<User>
```
- Fetches user by ID
- Throws 404 error if user not found
- Business rule: User must exist

**`createUser(userData: CreateUserDto)`**
```typescript
async createUser(userData: CreateUserDto): Promise<User>
```
- Checks if email already exists
- Throws 400 error if duplicate email
- Creates new user via repository
- Business rule: Email must be unique

**`updateUser(id: string, userData: UpdateUserDto)`**
```typescript
async updateUser(id: string, userData: UpdateUserDto): Promise<User>
```
- Verifies user exists
- If email is being changed, checks for duplicates
- Updates user via repository
- Business rules:
  - User must exist
  - New email must be unique

**`deleteUser(id: string)`**
```typescript
async deleteUser(id: string): Promise<void>
```
- Verifies user exists
- Deletes user via repository
- Business rule: User must exist before deletion

## Error Handling

Services use `HttpError` to communicate business rule violations:

```typescript
import { HttpError } from '../utils/httpError';

// Not found
throw new HttpError(404, 'Resource not found');

// Business rule violation
throw new HttpError(400, 'Email already exists');

// Unauthorized
throw new HttpError(401, 'Unauthorized');

// Forbidden
throw new HttpError(403, 'Forbidden');
```

## Creating a New Service

```typescript
import { YourRepository } from '../repositories/your.repository';
import { CreateYourDto, UpdateYourDto } from '../schemas/your.schema';
import { Your } from '../entities/your.entity';
import { HttpError } from '../utils/httpError';

export class YourService {
  private yourRepository: YourRepository;

  constructor() {
    this.yourRepository = new YourRepository();
  }

  async getAll(): Promise<Your[]> {
    return this.yourRepository.findAll();
  }

  async getById(id: string): Promise<Your> {
    const item = await this.yourRepository.findById(id);
    if (!item) {
      throw new HttpError(404, 'Item not found');
    }
    return item;
  }

  async create(data: CreateYourDto): Promise<Your> {
    // Add business logic validation
    // Check for duplicates, etc.
    return this.yourRepository.create(data);
  }

  async update(id: string, data: UpdateYourDto): Promise<Your> {
    const item = await this.getById(id); // Reuse validation
    
    // Add business logic validation
    
    const updated = await this.yourRepository.update(id, data);
    if (!updated) {
      throw new HttpError(500, 'Failed to update item');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.getById(id); // Ensure exists
    
    const deleted = await this.yourRepository.delete(id);
    if (!deleted) {
      throw new HttpError(500, 'Failed to delete item');
    }
  }
}
```

## Complex Business Logic Examples

### Working with Multiple Repositories

```typescript
export class OrderService {
  private orderRepository: OrderRepository;
  private userRepository: UserRepository;
  private productRepository: ProductRepository;

  async createOrder(userId: string, productIds: string[]): Promise<Order> {
    // Validate user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    // Validate all products exist
    const products = await this.productRepository.findByIds(productIds);
    if (products.length !== productIds.length) {
      throw new HttpError(400, 'Some products not found');
    }

    // Calculate total
    const total = products.reduce((sum, p) => sum + p.price, 0);

    // Create order
    return this.orderRepository.create({
      userId,
      productIds,
      total,
    });
  }
}
```

### Data Transformation

```typescript
async getUserProfile(id: string): Promise<UserProfile> {
  const user = await this.userRepository.findById(id);
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  // Transform to profile format (hiding sensitive data)
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    // Don't include password, internalNotes, etc.
  };
}
```

## Testing Services

Services should have unit tests that verify:
- Business logic correctness
- Error handling
- Repository method calls
- Data transformations

Mock repositories in tests:
```typescript
describe('UserService', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      create: jest.fn(),
    } as any;
    
    service = new UserService();
    (service as any).userRepository = mockRepository;
  });

  it('should throw error if user not found', async () => {
    mockRepository.findById.mockResolvedValue(null);
    
    await expect(service.getUserById('123'))
      .rejects.toThrow('User not found');
  });
});
```

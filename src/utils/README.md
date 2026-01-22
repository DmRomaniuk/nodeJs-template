# Utils

Utility functions and classes used throughout the application.

## HttpError

Custom error class for HTTP errors with status codes.

### `httpError.ts`

```typescript
export class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'HttpError';
    Error.captureStackTrace(this, this.constructor);
  }
}
```

### Usage

```typescript
import { HttpError } from '../utils/httpError';

// 400 Bad Request
throw new HttpError(400, 'Invalid input');

// 401 Unauthorized
throw new HttpError(401, 'Authentication required');

// 403 Forbidden
throw new HttpError(403, 'Access denied');

// 404 Not Found
throw new HttpError(404, 'Resource not found');

// 500 Internal Server Error
throw new HttpError(500, 'Something went wrong');
```

### Common Status Codes

- **200** - OK
- **201** - Created
- **204** - No Content
- **400** - Bad Request
- **401** - Unauthorized
- **403** - Forbidden
- **404** - Not Found
- **409** - Conflict
- **422** - Unprocessable Entity
- **500** - Internal Server Error

### In Services

```typescript
export class UserService {
  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }
    return user;
  }

  async createUser(data: CreateUserDto): Promise<User> {
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new HttpError(400, 'Email already exists');
    }
    return this.userRepository.create(data);
  }
}
```

## Adding New Utilities

Create utility files for:
- Common functions
- Helper classes
- Constants
- Type definitions
- Configuration helpers

### Example: Date Formatter

```typescript
// src/utils/dateFormatter.ts
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const formatDateTime = (date: Date): string => {
  return date.toISOString();
};
```

### Example: String Helpers

```typescript
// src/utils/stringHelpers.ts
export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
};
```

### Example: Constants

```typescript
// src/utils/constants.ts
export const MAX_PAGE_SIZE = 100;
export const DEFAULT_PAGE_SIZE = 10;

export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
} as const;
```

### Example: Logger

```typescript
// src/utils/logger.ts
export class Logger {
  static info(message: string, ...args: any[]): void {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, ...args);
  }

  static error(message: string, error?: Error): void {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error);
  }

  static warn(message: string, ...args: any[]): void {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, ...args);
  }
}
```

## Best Practices

1. **Single responsibility** - Each utility should do one thing well
2. **Pure functions** - Avoid side effects when possible
3. **Type safety** - Use TypeScript types
4. **Reusability** - Write generic, reusable code
5. **Documentation** - Add JSDoc comments for complex utilities
6. **Testing** - Write unit tests for utilities

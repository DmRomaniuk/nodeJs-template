# Controllers

Controllers handle HTTP requests and responses. They receive data from routes, pass it to services, and return appropriate responses.

## Responsibility

- Receive and parse HTTP requests
- Call appropriate service methods
- Handle response formatting
- Pass errors to error handling middleware

## Structure

```typescript
export class ExampleController {
  private exampleService: ExampleService;

  constructor() {
    this.exampleService = new ExampleService();
  }

  methodName = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.exampleService.methodName(req.params, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
```

## Best Practices

1. **Keep controllers thin** - Business logic belongs in services
2. **Use arrow functions** for methods to preserve `this` context
3. **Always handle errors** with try-catch and pass to `next()`
4. **Use proper HTTP status codes**:
   - `200` - OK
   - `201` - Created
   - `204` - No Content (for DELETE)
   - `400` - Bad Request
   - `404` - Not Found
   - `500` - Internal Server Error

## User Controller

### `user.controller.ts`

Handles all user-related HTTP operations.

#### Methods

**`getAllUsers`**
```typescript
getAllUsers = async (req: Request, res: Response, next: NextFunction)
```
- Retrieves all users from the database
- Returns JSON array of user objects

**`getUserById`**
```typescript
getUserById = async (req: Request, res: Response, next: NextFunction)
```
- Extracts `id` from URL parameters
- Returns single user object or 404 error

**`createUser`**
```typescript
createUser = async (req: Request, res: Response, next: NextFunction)
```
- Receives user data from request body
- Returns created user with 201 status

**`updateUser`**
```typescript
updateUser = async (req: Request, res: Response, next: NextFunction)
```
- Extracts `id` from URL parameters
- Updates user with data from request body
- Returns updated user object

**`deleteUser`**
```typescript
deleteUser = async (req: Request, res: Response, next: NextFunction)
```
- Extracts `id` from URL parameters
- Deletes user and returns 204 status

## Creating a New Controller

```typescript
import { Request, Response, NextFunction } from 'express';
import { YourService } from '../services/your.service';

export class YourController {
  private yourService: YourService;

  constructor() {
    this.yourService = new YourService();
  }

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const items = await this.yourService.getAll();
      res.json(items);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const item = await this.yourService.getById(id);
      res.json(item);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await this.yourService.create(req.body);
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  };
}
```

## Testing Controllers

Controllers should be tested with integration tests that verify:
- Correct HTTP status codes
- Proper response formatting
- Error handling
- Service method calls

Example test structure:
```typescript
describe('UserController', () => {
  it('should return all users', async () => {
    const response = await request(app).get('/api/users');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
```

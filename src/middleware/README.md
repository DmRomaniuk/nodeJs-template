# Middleware

Middleware functions process requests before they reach controllers or handle responses before they're sent to clients.

## Responsibility

- Log requests
- Validate request data
- Handle errors
- Authenticate/authorize requests
- Transform request/response data

## Available Middleware

### Logger (`logger.ts`)

Logs incoming HTTP requests with timestamp, method, and path.

```typescript
import { logger } from './middleware/logger';

app.use(logger);
```

**Output:**
```
[2026-01-22T08:00:00.000Z] GET /api/users
[2026-01-22T08:00:05.000Z] POST /api/users
```

### Error Handler (`errorHandler.ts`)

Catches and formats errors, returning appropriate HTTP responses.

```typescript
import { errorHandler } from './middleware/errorHandler';

// Must be last middleware
app.use(errorHandler);
```

**Features:**
- Handles `HttpError` instances with custom status codes
- Returns 500 for unexpected errors
- Logs error details to console

**Response format:**
```json
{
  "error": "Error message"
}
```

### Validate (`validate.ts`)

Validates request body against Zod schema.

```typescript
import { validate } from './middleware/validate';
import { createUserSchema } from './schemas/user.schema';

router.post('/', validate(createUserSchema), controller.create);
```

**Features:**
- Validates `req.body` against provided schema
- Throws `HttpError(400)` on validation failure
- Returns first validation error message

## Creating Custom Middleware

### Basic Middleware

```typescript
import { Request, Response, NextFunction } from 'express';

export const myMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Do something with request
  console.log('Processing request');
  
  // Continue to next middleware
  next();
};
```

### Middleware with Parameters

```typescript
export const checkRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role === role) {
      next();
    } else {
      throw new HttpError(403, 'Forbidden');
    }
  };
};

// Usage
router.get('/admin', checkRole('admin'), controller.getAdminData);
```

### Async Middleware

```typescript
export const asyncMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Async operations
    const data = await someAsyncOperation();
    req.customData = data;
    next();
  } catch (error) {
    next(error);
  }
};
```

## Common Middleware Patterns

### Authentication

```typescript
import { HttpError } from '../utils/httpError';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    throw new HttpError(401, 'No token provided');
  }
  
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    throw new HttpError(401, 'Invalid token');
  }
};
```

### Rate Limiting

```typescript
const requestCounts = new Map<string, number>();

export const rateLimit = (maxRequests: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const count = requestCounts.get(ip) || 0;
    
    if (count >= maxRequests) {
      throw new HttpError(429, 'Too many requests');
    }
    
    requestCounts.set(ip, count + 1);
    setTimeout(() => requestCounts.delete(ip), 60000); // Reset after 1 min
    next();
  };
};
```

### Request ID

```typescript
import { v4 as uuidv4 } from 'uuid';

export const requestId = (req: Request, res: Response, next: NextFunction) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
};
```

### CORS

```typescript
export const cors = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
};
```

## Middleware Order

Order matters! Typical order:

```typescript
// 1. Body parsers
app.use(express.json());

// 2. Logging
app.use(logger);

// 3. CORS
app.use(cors);

// 4. Authentication (on protected routes)
app.use('/api/protected', authenticate);

// 5. Routes
app.use('/api', routes);

// 6. Error handler (MUST BE LAST)
app.use(errorHandler);
```

## Error Handling in Middleware

Always pass errors to `next()`:

```typescript
export const myMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Do something
    await riskyOperation();
    next();
  } catch (error) {
    next(error); // Pass to error handler
  }
};
```

Or throw `HttpError`:

```typescript
import { HttpError } from '../utils/httpError';

export const checkSomething = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.required) {
    throw new HttpError(400, 'Required field missing');
  }
  next();
};
```

# Routes

Routes define API endpoints and connect them to controllers. They handle URL patterns, HTTP methods, and middleware.

## Responsibility

- Define API endpoint URLs
- Map HTTP methods to controller actions
- Apply middleware to specific routes
- Group related endpoints

## Structure

```typescript
import { Router } from 'express';
import { Controller } from '../controllers/controller';
import { validate } from '../middleware/validate';
import { schema } from '../schemas/schema';

const router = Router();
const controller = new Controller();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(schema), controller.create);
router.put('/:id', validate(schema), controller.update);
router.delete('/:id', controller.delete);

export default router;
```

## User Routes

### `user.routes.ts`

Defines all user-related endpoints.

| Method | Path | Controller | Middleware | Description |
|--------|------|------------|------------|-------------|
| GET | `/` | `getAllUsers` | - | Get all users |
| GET | `/:id` | `getUserById` | - | Get user by ID |
| POST | `/` | `createUser` | validate | Create new user |
| PUT | `/:id` | `updateUser` | validate | Update user |
| DELETE | `/:id` | `deleteUser` | - | Delete user |

### Main Routes (`index.ts`)

Aggregates all route modules.

```typescript
import userRoutes from './user.routes';

router.use('/users', userRoutes);
```

**Result:** All user routes are prefixed with `/users`
- `/api/users` → getAllUsers
- `/api/users/:id` → getUserById
- etc.

## API Documentation

Base URL: `http://localhost:3000/api`

### GET /users

Get all users.

**Response 200:**
```json
[
  {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "age": 25,
    "createdAt": "2026-01-22T08:00:00.000Z",
    "updatedAt": "2026-01-22T08:00:00.000Z"
  }
]
```

### GET /users/:id

Get user by ID.

**Parameters:**
- `id` (path) - User UUID

**Response 200:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "age": 25,
  "createdAt": "2026-01-22T08:00:00.000Z",
  "updatedAt": "2026-01-22T08:00:00.000Z"
}
```

**Response 404:**
```json
{
  "error": "User not found"
}
```

### POST /users

Create new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "age": 25
}
```

**Response 201:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "age": 25,
  "createdAt": "2026-01-22T08:00:00.000Z",
  "updatedAt": "2026-01-22T08:00:00.000Z"
}
```

**Response 400:**
```json
{
  "error": "Validation error message"
}
```

### PUT /users/:id

Update user.

**Parameters:**
- `id` (path) - User UUID

**Request Body:** (all fields optional)
```json
{
  "email": "newemail@example.com",
  "name": "Jane Doe",
  "age": 30
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "email": "newemail@example.com",
  "name": "Jane Doe",
  "age": 30,
  "createdAt": "2026-01-22T08:00:00.000Z",
  "updatedAt": "2026-01-22T08:30:00.000Z"
}
```

### DELETE /users/:id

Delete user.

**Parameters:**
- `id` (path) - User UUID

**Response 204:** No content

**Response 404:**
```json
{
  "error": "User not found"
}
```

## Creating New Routes

### Simple Route Module

```typescript
import { Router } from 'express';
import { YourController } from '../controllers/your.controller';

const router = Router();
const controller = new YourController();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
```

### With Validation

```typescript
import { validate } from '../middleware/validate';
import { createSchema, updateSchema } from '../schemas/your.schema';

router.post('/', validate(createSchema), controller.create);
router.put('/:id', validate(updateSchema), controller.update);
```

### With Authentication

```typescript
import { authenticate } from '../middleware/auth';

router.get('/', authenticate, controller.getAll);
router.post('/', authenticate, controller.create);
```

### Register in Main Routes

```typescript
// src/routes/index.ts
import yourRoutes from './your.routes';

router.use('/yours', yourRoutes);
```

## Route Parameters

### Path Parameters

```typescript
router.get('/:id', controller.getById);
router.get('/users/:userId/posts/:postId', controller.getUserPost);
```

Access in controller:
```typescript
const { id } = req.params;
const { userId, postId } = req.params;
```

### Query Parameters

```typescript
// GET /users?page=1&limit=10
router.get('/', controller.getAll);
```

Access in controller:
```typescript
const { page, limit } = req.query;
```

### Request Body

```typescript
router.post('/', controller.create);
```

Access in controller:
```typescript
const data = req.body;
```

## Route Grouping

### Nested Routes

```typescript
const userRouter = Router();
const postRouter = Router({ mergeParams: true });

postRouter.get('/', postController.getUserPosts);
postRouter.post('/', postController.createUserPost);

userRouter.use('/:userId/posts', postRouter);
```

Result:
- GET `/users/:userId/posts`
- POST `/users/:userId/posts`

### Version Prefixes

```typescript
// src/routes/index.ts
const v1Router = Router();
v1Router.use('/users', userRoutes);

const v2Router = Router();
v2Router.use('/users', userRoutesV2);

app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);
```

## Best Practices

1. **RESTful conventions** - Use standard HTTP methods
2. **Consistent naming** - Use plural nouns for resources (`/users`, not `/user`)
3. **Validation** - Always validate input data
4. **Error handling** - Let controllers handle errors
5. **Middleware order** - Apply in correct order (auth → validation → controller)
6. **Documentation** - Keep API docs updated

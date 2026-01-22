# Simple Node.js Application

> 🎯 Production-ready Node.js REST API template with TypeScript, Express, TypeORM, and Docker

A clean, scalable Node.js REST API boilerplate with layered architecture, abstract base repository, comprehensive validation, and full Docker support.

## ✨ Features

- 🏗️ **Layered Architecture** - Clean separation: Routes → Controllers → Services → Repositories
- 🔄 **Generic Base Repository** - Reusable CRUD operations for any entity
- ✅ **Input Validation** - Zod schemas with custom middleware
- 🔒 **Type Safety** - 100% TypeScript, no `any` types
- 🐳 **Docker Ready** - Development & Production Docker setups
- 📝 **Comprehensive Documentation** - Docs for every layer
- 🎨 **Multiple Entities Example** - User & Product resources included
- 🔧 **PostgreSQL** - TypeORM with migrations support

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup database
createdb simple_app

# Configure environment
cp .env.example .env

# Run in development mode
npm run dev
```

Server runs at `http://localhost:3000`

## 📋 Technologies

- **Node.js** + **TypeScript**
- **Express** - Web framework
- **TypeORM** - ORM for PostgreSQL
- **Zod** - Validation
- **PostgreSQL** - Database

## 🏗️ Architecture

Layered architecture with clear separation of concerns:

```
Request → Routes → Controller → Service → Repository → Database
                      ↓
                  Middleware
```

## 📁 Project Structure

```
src/
├── controllers/     # HTTP request handlers
├── services/        # Business logic
├── repositories/    # Database operations
├── entities/        # TypeORM models
├── schemas/         # Validation schemas
├── middleware/      # Express middleware
├── routes/          # API routes
├── utils/           # Helper functions
├── app.ts           # Express app setup
├── server.ts        # Entry point
└── data-source.ts   # Database connection
```

## 📚 Documentation

Detailed documentation for each component:

- **[Controllers](src/controllers/README.md)** - HTTP request handling
- **[Services](src/services/README.md)** - Business logic layer
- **[Repositories](src/repositories/README.md)** - Database access layer
- **[Entities](src/entities/README.md)** - Data models
- **[Schemas](src/schemas/README.md)** - Validation schemas
- **[Middleware](src/middleware/README.md)** - Request processing
- **[Routes](src/routes/README.md)** - API routing
- **[Utils](src/utils/README.md)** - Utility functions

## 🔌 API Endpoints

Base URL: `http://localhost:3000/api`

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

See [Routes documentation](src/routes/README.md) for detailed API specs.

## ⚙️ Configuration

Create `.env` file:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=simple_app
```

## 🛠️ Scripts

```bash
npm run dev      # Development mode with hot reload
npm run build    # Build for production
npm start        # Run production build
npm run typeorm  # TypeORM CLI commands
```

## 📝 Example Usage

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "name": "Test User", "age": 25}'

# Get all users
curl http://localhost:3000/api/users
```

## 📋 Using as Template

### 1. Clone or Use as Template

```bash
# Clone the repository
git clone <your-repo-url>
cd simple-nodejs-app

# Remove git history to start fresh
rm -rf .git
git init
```

### 2. Customize Project

1. Update `package.json` - change name, description, author
2. Update database name in `.env.example` and docker-compose files
3. Remove example entities (User, Product) if not needed
4. Add your own entities following the pattern

### 3. Start Development

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start with Docker
npm run docker:dev

# Or without Docker (requires local PostgreSQL)
npm run dev
```

## 🧪 Adding New Features

### Quick Example: Adding a "Post" Entity

1. **Create Entity** `src/entities/post.entity.ts`:
```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @CreateDateColumn()
  createdAt: Date;
}
```

2. **Create Schema** `src/schemas/post.schema.ts`:
```typescript
import { z } from 'zod';

export const createPostSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(10),
});

export type CreatePostDto = z.infer<typeof createPostSchema>;
```

3. **Create Repository** `src/repositories/post.repository.ts`:
```typescript
import { Post } from '../entities/post.entity';
import { BaseRepository } from './base.repository';

export class PostRepository extends BaseRepository<Post> {
  constructor() {
    super(Post);
  }
}
```

4. **Create Service** `src/services/post.service.ts`:
```typescript
import { PostRepository } from '../repositories/post.repository';
import { CreatePostDto } from '../schemas/post.schema';
import { HttpError } from '../utils/httpError';

export class PostService {
  private postRepository: PostRepository;

  constructor() {
    this.postRepository = new PostRepository();
  }

  async getAll() {
    return this.postRepository.findAll();
  }

  async create(data: CreatePostDto) {
    return this.postRepository.create(data);
  }
}
```

5. **Create Controller** `src/controllers/post.controller.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import { PostService } from '../services/post.service';

export class PostController {
  private postService = new PostService();

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const posts = await this.postService.getAll();
      res.json(posts);
    } catch (error) {
      next(error);
    }
  };
}
```

6. **Add Routes** in `src/routes/index.ts`:
```typescript
import postRoutes from './post.routes';
router.use('/posts', postRoutes);
```

See component-specific documentation for detailed guides.

## 🤝 Contributing

1. Fork the project
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

ISC

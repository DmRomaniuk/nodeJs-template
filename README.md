# Simple Node.js Application

Production-ready Node.js REST API template with TypeScript, Express, TypeORM, and Docker.

## Features

- Layered architecture (Routes → Controllers → Services → Repositories)
- TypeScript with type safety
- PostgreSQL with TypeORM
- Zod validation
- Docker support
- Database migrations & seeding

## Quick Start

```bash
npm install
cp .env.example .env
npm run docker:dev
```

Server: `http://localhost:3000`

## Stack

- Node.js + TypeScript
- Express
- TypeORM + PostgreSQL
- Zod validation
- Docker

## Project Structure

```
src/
├── controllers/     # HTTP handlers
├── services/        # Business logic
├── repositories/    # Database access
├── entities/        # TypeORM models
├── migrations/      # DB migrations
├── seeds/           # Sample data
├── schemas/         # Validation
├── middleware/      # Express middleware
├── routes/          # API routes
└── utils/           # Helpers
```

## API

Base: `http://localhost:3000/api`

- `GET /users` - List users
- `GET /users/:id` - Get user
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

## Configuration

`.env` file:
```env
PORT=3000
NODE_ENV=development
DB_HOST=postgres  # or localhost for local dev
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=simple_app
```

## Commands

```bash
# Development
npm run dev                    # Local development
npm run docker:dev             # Docker development
npm run build                  # Build
npm start                      # Production

# Database
npm run seed                   # Add sample data (local)
npm run seed:docker            # Add sample data (Docker)
npm run migration:generate ... # Generate migration
npm run migration:run          # Run migrations
```

## Database

**Development**: Auto-sync enabled (`synchronize: true`)
**Production**: Use migrations

```bash
# Generate migration before production
npm run migration:generate src/migrations/InitialSchema

# Deploy with NODE_ENV=production (migrations auto-run)
```

**Seeding**: `npm run seed` adds sample users and products.

## Adding New Entities

1. Create entity in `src/entities/`
2. Create schema in `src/schemas/`
3. Create repository extending `BaseRepository`
4. Create service using repository
5. Create controller and routes
6. Schema updates automatically in dev (or generate migration for production)

## License

ISC

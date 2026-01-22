# Docker Setup Guide

This project includes Docker configuration for both development and production environments.

## Prerequisites

- Docker Desktop installed
- Docker Compose installed (comes with Docker Desktop)

## Quick Start

### Development Mode (with hot reload)

```bash
npm run docker:dev
```

This will:
- Start PostgreSQL database
- Start the app with hot reload
- Mount your source code (changes reflect immediately)

Access the app at `http://localhost:3000`

### Production Mode

```bash
npm run docker:prod
```

This will:
- Build optimized production image
- Start PostgreSQL database
- Start the app in production mode

## Available Commands

```bash
# Development
npm run docker:dev              # Start dev environment
npm run docker:dev:down         # Stop dev environment

# Production
npm run docker:prod             # Start prod environment
npm run docker:prod:down        # Stop prod environment

# Logs
npm run docker:logs             # View app logs
```

## Manual Docker Commands

### Development

```bash
# Build and start
docker-compose -f docker-compose.dev.yml up --build

# Start in background
docker-compose -f docker-compose.dev.yml up -d

# Stop
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f app
```

### Production

```bash
# Build and start
docker-compose up --build

# Start in background
docker-compose up -d

# Stop
docker-compose down

# Remove volumes (clean database)
docker-compose down -v
```

## Architecture

### Development Setup (`docker-compose.dev.yml`)
- Uses `Dockerfile.dev`
- Mounts source code for hot reload
- Includes dev dependencies
- Database: separate volume `postgres_data_dev`

### Production Setup (`docker-compose.yml`)
- Uses multi-stage `Dockerfile`
- Optimized image size
- Only production dependencies
- Database: separate volume `postgres_data`

## Environment Variables

Environment variables are set in `docker-compose.yml` files.

For local development without Docker, copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

## Database Access

### From Host Machine

```bash
# Using psql
psql -h localhost -U postgres -d simple_app

# Using connection string
postgresql://postgres:postgres@localhost:5432/simple_app
```

### From Docker Container

```bash
# Enter postgres container
docker exec -it simple-app-db-dev psql -U postgres -d simple_app

# Or for production
docker exec -it simple-app-db psql -U postgres -d simple_app
```

## Troubleshooting

### Port already in use

If port 3000 or 5432 is already in use:

```bash
# Stop the containers
npm run docker:dev:down

# Change ports in docker-compose.dev.yml
# Example: "3001:3000" for app, "5433:5432" for postgres
```

### Database connection issues

```bash
# Check if postgres is healthy
docker-compose -f docker-compose.dev.yml ps

# View postgres logs
docker-compose -f docker-compose.dev.yml logs postgres

# Recreate database
docker-compose -f docker-compose.dev.yml down -v
npm run docker:dev
```

### Clean rebuild

```bash
# Remove all containers, images, and volumes
docker-compose -f docker-compose.dev.yml down -v --rmi all

# Rebuild from scratch
npm run docker:dev
```

## Docker Image Optimization

The production Dockerfile uses multi-stage builds:

1. **Builder stage**: Installs all dependencies and builds TypeScript
2. **Production stage**: Only includes production dependencies and compiled code

This results in a much smaller final image (~150MB vs ~500MB).

## Best Practices

1. **Development**: Use `docker-compose.dev.yml` for development with hot reload
2. **Production**: Use `docker-compose.yml` for production deployments
3. **Data**: Volumes persist database data between container restarts
4. **Logs**: Use `npm run docker:logs` to debug issues
5. **Clean**: Run `down -v` to completely reset the environment

## Deploying to Production

### Using Docker Compose

```bash
# On your server
git clone <your-repo>
cd simple-nodejs-app
docker-compose up -d
```

### Using Docker Image

```bash
# Build image
docker build -t simple-nodejs-app .

# Push to registry
docker tag simple-nodejs-app your-registry/simple-nodejs-app:latest
docker push your-registry/simple-nodejs-app:latest

# Deploy
docker pull your-registry/simple-nodejs-app:latest
docker run -d -p 3000:3000 --env-file .env your-registry/simple-nodejs-app:latest
```

## Health Checks

The PostgreSQL service includes a health check that ensures the database is ready before starting the app.

You can add health checks to the app service as well:

```yaml
healthcheck:
  test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

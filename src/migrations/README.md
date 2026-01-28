# Database Migrations

This directory contains TypeORM migrations for managing database schema changes.

## Initial Setup

When setting up a new project, generate the initial migrations:

```bash
npm run migration:generate src/migrations/InitialSchema
```

This will create migration files based on your current entities (User, Product, etc.).

## Running Migrations

Migrations are automatically run on application startup (configured in `ormconfig.ts`).

To manually run migrations:

```bash
npm run migration:run
```

## Workflow

### Adding a New Entity or Modifying Existing

1. Create or modify your entity in `src/entities/`
2. Generate a migration:
   ```bash
   npm run migration:generate src/migrations/DescriptiveName
   ```
3. Review the generated migration file
4. Migrations will run automatically on next app start, or run manually:
   ```bash
   npm run migration:run
   ```

### Creating Empty Migration

For custom SQL or data migrations:

```bash
npm run migration:create src/migrations/CustomMigrationName
```

### Reverting Migrations

To undo the last migration:

```bash
npm run migration:revert
```

### Checking Migration Status

To see which migrations have been run:

```bash
npm run migration:show
```

## Best Practices

- Always review generated migrations before running them
- Use descriptive names for migrations (e.g., `AddUserEmailIndex`, `CreateOrdersTable`)
- Never modify migrations that have already been run in production
- Keep migrations small and focused on a single change
- Test migrations in development before deploying

## Migration Files

Migration files are named with a timestamp prefix (e.g., `1737710000000-InitialSchema.ts`).

Each migration has two methods:
- `up()` - applies the migration
- `down()` - reverts the migration

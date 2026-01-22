# Schemas

Schemas define validation rules for incoming data using Zod. They ensure data integrity before it reaches the business logic layer.

## Responsibility

- Validate request body data
- Define data shape and constraints
- Provide type inference for TypeScript
- Generate error messages for invalid data

## Structure

```typescript
import { z } from 'zod';

export const createSchema = z.object({
  field: z.string().min(1),
  email: z.string().email(),
  age: z.number().int().positive().optional(),
});

export const updateSchema = z.object({
  field: z.string().min(1).optional(),
  email: z.string().email().optional(),
});

export type CreateDto = z.infer<typeof createSchema>;
export type UpdateDto = z.infer<typeof updateSchema>;
```

## Best Practices

1. **Separate schemas** - Create separate schemas for create and update operations
2. **Export types** - Use `z.infer` to export TypeScript types
3. **Clear error messages** - Provide descriptive error messages
4. **Reusable schemas** - Extract common validations into reusable schemas
5. **Match entity structure** - Schema fields should match entity fields (without DB-specific fields)

## User Schema

### `user.schema.ts`

Validation schemas for User entity operations.

#### Create User Schema

```typescript
export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  age: z.number().int().positive().optional(),
});
```

**Validation Rules:**
- `email` - Required, must be valid email format
- `name` - Required, minimum 2 characters
- `age` - Optional, must be positive integer

#### Update User Schema

```typescript
export const updateUserSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  age: z.number().int().positive().optional(),
});
```

**Validation Rules:**
- All fields are optional
- Same constraints as create schema when provided

#### Types

```typescript
export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
```

## Zod Validation Methods

### String Validations

```typescript
z.string()                           // Must be string
z.string().min(5)                    // Minimum length
z.string().max(100)                  // Maximum length
z.string().length(10)                // Exact length
z.string().email()                   // Valid email
z.string().url()                     // Valid URL
z.string().uuid()                    // Valid UUID
z.string().regex(/pattern/)          // Match regex
z.string().startsWith('prefix')      // Starts with
z.string().endsWith('suffix')        // Ends with
z.string().trim()                    // Trim whitespace
z.string().toLowerCase()             // Convert to lowercase
z.string().toUpperCase()             // Convert to uppercase
```

### Number Validations

```typescript
z.number()                           // Must be number
z.number().int()                     // Must be integer
z.number().positive()                // Must be > 0
z.number().negative()                // Must be < 0
z.number().nonnegative()             // Must be >= 0
z.number().min(5)                    // Minimum value
z.number().max(100)                  // Maximum value
z.number().multipleOf(5)             // Must be multiple of
```

### Boolean Validations

```typescript
z.boolean()                          // Must be boolean
```

### Date Validations

```typescript
z.date()                             // Must be Date object
z.string().datetime()                // ISO 8601 string
z.coerce.date()                      // Coerce to Date
```

### Array Validations

```typescript
z.array(z.string())                  // Array of strings
z.array(z.number()).min(1)           // Non-empty array
z.array(z.string()).max(10)          // Max 10 items
z.array(z.string()).length(5)        // Exactly 5 items
z.array(z.string()).nonempty()       // At least 1 item
```

### Object Validations

```typescript
z.object({
  name: z.string(),
  age: z.number(),
})

// Partial (all fields optional)
z.object({ ... }).partial()

// Pick specific fields
z.object({ ... }).pick({ name: true })

// Omit specific fields
z.object({ ... }).omit({ age: true })

// Strict (no extra fields allowed)
z.object({ ... }).strict()
```

### Optional and Nullable

```typescript
z.string().optional()                // string | undefined
z.string().nullable()                // string | null
z.string().nullish()                 // string | null | undefined
```

### Enums

```typescript
z.enum(['admin', 'user', 'guest'])
z.nativeEnum(MyEnum)
```

### Unions

```typescript
z.union([z.string(), z.number()])    // string | number
z.string().or(z.number())            // Alternative syntax
```

## Creating a New Schema

```typescript
import { z } from 'zod';

// Create schema
export const createYourSchema = z.object({
  requiredField: z.string().min(1, 'Field is required'),
  email: z.string().email('Invalid email'),
  age: z.number().int().positive('Age must be positive').optional(),
  role: z.enum(['admin', 'user'], {
    errorMap: () => ({ message: 'Invalid role' })
  }),
  tags: z.array(z.string()).optional(),
});

// Update schema (all fields optional)
export const updateYourSchema = createYourSchema.partial();

// Alternative: Manually define update schema
export const updateYourSchema2 = z.object({
  requiredField: z.string().min(1).optional(),
  email: z.string().email().optional(),
  age: z.number().int().positive().optional(),
});

// Export types
export type CreateYourDto = z.infer<typeof createYourSchema>;
export type UpdateYourDto = z.infer<typeof updateYourSchema>;
```

## Custom Validations

### Refine Method

```typescript
const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .refine(
    (val) => /[A-Z]/.test(val),
    'Password must contain at least one uppercase letter'
  )
  .refine(
    (val) => /[0-9]/.test(val),
    'Password must contain at least one number'
  );
```

### SuperRefine

```typescript
const schema = z.object({
  password: z.string(),
  confirmPassword: z.string(),
}).superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });
  }
});
```

### Transform

```typescript
const schema = z.object({
  email: z.string().email().transform(val => val.toLowerCase()),
  age: z.string().transform(val => parseInt(val)),
});
```

## Advanced Patterns

### Nested Objects

```typescript
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zipCode: z.string().regex(/^\d{5}$/),
});

const userSchema = z.object({
  name: z.string(),
  address: addressSchema,
});
```

### Recursive Schemas

```typescript
type Category = {
  name: string;
  subcategories: Category[];
};

const categorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    name: z.string(),
    subcategories: z.array(categorySchema),
  })
);
```

### Conditional Validation

```typescript
const schema = z.object({
  type: z.enum(['personal', 'business']),
  taxId: z.string().optional(),
}).refine(
  (data) => data.type !== 'business' || !!data.taxId,
  {
    message: 'Tax ID is required for business accounts',
    path: ['taxId'],
  }
);
```

## Error Handling

The validate middleware automatically handles Zod errors:

```typescript
// src/middleware/validate.ts
export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      throw new HttpError(400, error.errors?.[0]?.message || 'Validation error');
    }
  };
};
```

## Testing Schemas

```typescript
describe('User Schema', () => {
  it('should validate correct user data', () => {
    const data = {
      email: 'test@example.com',
      name: 'Test User',
      age: 25,
    };
    
    expect(() => createUserSchema.parse(data)).not.toThrow();
  });

  it('should reject invalid email', () => {
    const data = {
      email: 'invalid-email',
      name: 'Test User',
    };
    
    expect(() => createUserSchema.parse(data)).toThrow();
  });
});
```

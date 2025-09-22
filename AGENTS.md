# Agent Guidelines for f8f

## Build/Lint/Test Commands
- **Build all apps**: `bun build`
- **Dev mode**: `bun dev` (runs all apps)
- **Lint & format**: `bun check` (Biome)
- **Type check**: `bun check-types`
- **Single app dev**: `bun dev:web` or `bun dev:server`
- **Database**: `bun db:push` (schema), `bun db:studio` (UI)
- **Email automation**: Requires Gmail OAuth and OpenAI API keys

No test framework configured yet.

## Code Style Guidelines

### TypeScript
- Strict mode enabled
- ESNext target and modules
- Path aliases: `@/*` maps to `./src/*`
- Interfaces for complex types, inline for simple ones
- Explicit return types for functions

### Formatting (Biome)
- Double quotes for strings
- Space indentation
- No semicolons
- Import organization enabled
- Self-closing JSX elements

### Naming Conventions
- camelCase: variables, functions, hooks
- PascalCase: components, interfaces, types
- kebab-case: file names

### React/Vue Patterns
- Functional components with hooks
- Event handlers: `handleEventName`
- State: `useState` with descriptive names
- Props: typed with interfaces

### Backend (Hono)
- Async/await for all async operations
- Try/catch for error handling
- Middleware for auth/validation
- JSON responses with proper status codes
- Node execution: Return `{ success: boolean, output?: any, error?: string }`

### Error Handling
- Try/catch blocks around async operations
- Console.error for logging errors
- Return error responses with appropriate HTTP codes
- Graceful fallbacks for missing data

### Imports
- External libraries first
- Internal imports with path aliases
- Type-only imports when possible
- Group related imports together
- Node imports: Use relative paths from classes/node/index.ts

### Security
- Never log or commit secrets/keys
- Validate all user inputs with Zod
- Use environment variables for config
- HTTPS in production
- User isolation: All DB queries filter by userId
- Credential encryption: API keys stored securely
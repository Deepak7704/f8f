### Demo Video

[![f8f Demo Video](https://img.youtube.com/vi/oBaFGeXilY4/0.jpg)](https://www.youtube.com/watch?v=oBaFGeXilY4)

## TODOs

- [ ] get actuall credntials from APIs
- [x] fix giving the production URL to end USER
- [x] real time toasts on execition failur
- [ ] pub/sub implementation for execution (not really required)
- [ ] rename the workflow to manual trigger form bruh
- [ ] show or list the webhook URL bruh
- [ ] on break of node it should respond on failur
- [ ] gmail receving node and sending it at database list
- [x] impl response DB_Schema for AGENT_NODE
- [ ] agent_node with open-router promt processing
- [ ] gmail i-map setup for receving main as input in the 2nd node (background worker)

# f8f

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that combines React, TanStack Router, Hono, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **TanStack Router** - File-based routing with full type safety
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **shadcn/ui** - Reusable UI components
- **Hono** - Lightweight, performant server framework
- **Bun** - Runtime environment
- **Mongoose** - TypeScript-first ORM
- **Prisma** - Type-safe ORM for MongoDB
- **MongoDB** - Database engine
- **Authentication** - Better-Auth
- **Biome** - Linting and formatting
- **Turborepo** - Optimized monorepo build system
- **React Flow** - Visual workflow editor
- **Email Automation** - Gmail integration with AI responses
- **Node-Based Workflows** - Drag-and-drop automation builder

## Getting Started

First, install the dependencies:

```bash
bun install
```

## Database Setup

This project uses MongoDB with Prisma and Mongoose.

1. Make sure you have MongoDB set up.
2. Update your `apps/server/.env` file with your MongoDB connection URI.

3. Apply the schema to your database:

```bash
bun db:push
```

Then, run the development server:

```bash
bun dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
f8f/
├── apps/
│   ├── web/         # Frontend application (React + TanStack Router)
│   └── server/      # Backend API (Hono)
├── packages/
│   ├── database/    # Prisma schema and models
│   ├── types/       # Shared TypeScript interfaces
│   └── constants/   # App constants
```

## Available Scripts

- `bun dev`: Start all applications in development mode
- `bun build`: Build all applications
- `bun dev:web`: Start only the web application
- `bun dev:server`: Start only the server
- `bun check-types`: Check TypeScript types across all apps
- `bun db:push`: Push schema changes to database
- `bun db:studio`: Open database studio UI
- `bun check`: Run Biome formatting and linting

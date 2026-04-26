# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Code Style

Use comments sparingly. Only comment complex code.

## Commands

```bash
# First-time setup
npm run setup          # install + prisma generate + migrate

# Development
npm run dev            # Next.js dev server with Turbopack (http://localhost:3000)
npm run dev:daemon     # Same but runs in background, logs → logs.txt

# Build / lint / test
npm run build
npm run lint
npm run test           # Vitest (all tests)
npx vitest run src/path/to/file.test.ts   # single test file

# Database
npx prisma migrate dev   # apply new migration
npm run db:reset         # wipe and re-run all migrations
```

All `next` commands require `NODE_OPTIONS='--require ./node-compat.cjs'` — the npm scripts handle this automatically; don't invoke `next` directly.

The app runs without an `ANTHROPIC_API_KEY` — it falls back to a mock provider that returns static code.

## Architecture

### Overview
UIGen is an AI-powered React component generator. Users describe what they want in a chat; Claude generates files using tool calls; those files live in an in-memory virtual file system; the preview pane renders them live in an iframe without any disk I/O.

### Virtual File System (`src/lib/file-system.ts`)
`VirtualFileSystem` is an in-memory tree of `FileNode` objects (files and directories). It is the single source of truth for generated code. It serializes to/from `Record<string, FileNode>` for API transport and DB persistence. The singleton `fileSystem` export is used server-side; the client always works through `FileSystemContext`.

### AI Tool Loop (`src/app/api/chat/route.ts`)
The chat endpoint uses the Vercel AI SDK `streamText` with two tools:
- **`str_replace_editor`** — view / create / str_replace / insert on the virtual FS (`src/lib/tools/str-replace.ts`)
- **`file_manager`** — rename / delete (`src/lib/tools/file-manager.ts`)

The system prompt is in `src/lib/prompts/generation.tsx` and is sent with Anthropic prompt caching (`cacheControl: ephemeral`). The full virtual FS is serialized and sent with every request so the model always has current file state. On finish, the updated messages and FS are persisted to the DB if the user is authenticated.

### Live Preview (`src/components/preview/PreviewFrame.tsx` + `src/lib/transform/jsx-transformer.ts`)
When the FS changes, `PreviewFrame` calls `createImportMap` which:
1. Transforms every `.js/.jsx/.ts/.tsx` file via **Babel standalone** (browser-side, no server round-trip)
2. Creates blob URLs for each transformed module
3. Builds an ES Module import map resolving `@/` aliases, extension-less imports, and third-party packages via `esm.sh`
4. Injects Tailwind CSS (CDN) and all collected CSS into the iframe's `srcdoc`

Missing local imports get placeholder stub modules; missing npm packages are proxied through `esm.sh`.

### State Management
Two React contexts wrap the entire app:
- **`FileSystemContext`** (`src/lib/contexts/file-system-context.tsx`) — owns the `VirtualFileSystem` instance and exposes CRUD helpers. Also contains `handleToolCall`, which applies AI tool calls from the stream to the FS client-side, triggering a `refreshTrigger` increment that causes `PreviewFrame` to re-render.
- **`ChatContext`** (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI SDK's `useChat`, wires `onToolCall` → `handleToolCall`, and serializes the FS into every request body.

### Auth
JWT-based session stored in an httpOnly cookie (`auth-token`). `src/lib/auth.ts` is `"server-only"`. The middleware (`src/middleware.ts`) protects `/api/projects` and `/api/filesystem`. Anonymous users can generate components but projects are only persisted for authenticated users. `src/lib/anon-work-tracker.ts` remembers anonymous work in `localStorage` so it can be offered for save after sign-up.

### Database
SQLite via Prisma. Schema: `User` (email + bcrypt password) → `Project` (messages JSON + FS data JSON). Generated client lives in `src/generated/prisma/` (not `node_modules`). Always run `npx prisma generate` after schema changes.

### Testing
Vitest with jsdom. Tests live in `__tests__/` subdirectories alongside the code they test. Import aliases (`@/`) work via `vite-tsconfig-paths`.

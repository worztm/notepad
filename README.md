# Notepad

A minimalist desktop markdown notepad app built with **Wails3** (Go) + **React** (TypeScript).

## Architecture

```
┌─────────────────────────────────────┐
│            Go Backend               │
│  ┌───────────────────────────────┐  │
│  │       NoteService             │  │
│  │  ListNotes · OpenNote         │  │
│  │  SaveNote · CreateNote        │  │
│  │  DeleteNote                   │  │
│  └──────────┬────────────────────┘  │
│             │ exposes               │
│  ┌──────────▼────────────────────┐  │
│  │   wails3 Runtime Bindings     │  │
│  │  (auto-generated TS client)   │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│         React Frontend              │
│  ┌───────────────────────────────┐  │
│  │  App.tsx (editor + sidebar)   │  │
│  │  ├── note list (CRUD)         │  │
│  │  └── markdown textarea        │  │
│  └───────────────────────────────┘  │
│  Built with: Vite + SWC             │
└─────────────────────────────────────┘
```

## Tech Stack

| Layer          | Technology                          |
| -------------- | ----------------------------------- |
| Runtime        | [Wails3](https://v3.wails.io/)      |
| Backend        | Go 1.25                             |
| Frontend       | React 18 + TypeScript               |
| Build Tool     | Vite 8 + SWC                        |
| Task Runner    | [Taskfile.yml](Taskfile.yml)        |
| Styling        | Vanilla CSS (dark theme)            |
| Storage        | `~/.notepad/*.md` files on disk     |

## How It Works

### Backend (`noteservice.go`)
- `NoteService` is a Go struct registered as a Wails3 service
- Notes are stored as `.md` files in `~/.notepad/`
- Methods are automatically exposed to the frontend via Wails bindings
- Auto-save debounces at 600ms on the frontend

### Frontend (`frontend/src/App.tsx`)
- Single-page React app with a sidebar (note list) + main area (editor)
- Communicates with the Go backend through auto-generated TypeScript bindings (`frontend/bindings/`)
- Dark theme with monospace editor (`#121212` background, `#4a9eff` accent)

### Build System (`Taskfile.yml`)
- `task build` — production build for current OS
- `task dev` — hot-reload development mode
- `task package` — create distributable package
- Platform-specific tasks in `build/{windows,darwin,linux}/`

## Getting Started

```bash
# Development (hot reload)
wails3 dev

# Production build
wails3 build

# Run via task runner
task dev
```

## Project Structure

```
├── main.go                  # Entry point, Wails3 app setup
├── noteservice.go           # Note CRUD backend service
├── Taskfile.yml             # Build task definitions
├── build/                   # Build config + platform assets
├── frontend/
│   ├── src/App.tsx          # React UI
│   ├── src/App.css          # Styles
│   ├── index.html           # HTML shell
│   ├── vite.config.ts       # Vite config (SWC + Wails plugin)
│   └── bindings/            # Auto-generated TS client
└── bin/                     # Compiled binary output
```

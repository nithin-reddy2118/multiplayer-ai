# MULTIPLAYER AI — All AI. One Universe.

A complete, full-stack multi-model AI collaboration, comparison, and development platform built with React, TypeScript, Tailwind CSS, Express, and the `@google/genai` SDK.

---

## Project Overview

**MULTIPLAYER AI** unifies multiple AI model providers, autonomous agents, team collaboration rooms, manual multi-model selection, and a 3-column live development workspace into one full-stack web application.

Users can query a single manually chosen AI model or broadcast prompts to multiple selected models simultaneously, compare latency and token economics side-by-side, build custom agents with attached tools and knowledge files, manage approval gates for sensitive AI operations, configure and test their own API keys per provider, and develop directly inside an integrated 3-panel Studio mode.

---

## Features

- **3-Panel Live Development Workspace (`StudioWorkspace`)**:
  - **Left Column**: Interactive project file explorer with source categorization, file search, and inspection.
  - **Center Column**: AI Development Chat with build diagnostics, file modification summaries, and retry support.
  - **Right Column**: Embedded live interactive preview with desktop/mobile responsiveness controls.
- **Strict Manual Model & Provider Selection**:
  - Choose **Single Model (Manual)** or **Compare Multiple** directly in the chat workspace. Requests strictly use your chosen model(s) and their corresponding provider API keys—never switching providers automatically.
- **Per-Provider API Key Management (`Settings` & `Provider Hub`)**:
  - Add, update, remove, and live-test your own API keys for Google Gemini, Anthropic Claude, OpenAI, DeepSeek, Groq, Mistral, xAI Grok, OpenRouter, Perplexity, Together AI, Fireworks AI, Hugging Face, Cohere, AI21 Labs, Microsoft Azure AI, Replicate, local Ollama, and custom OpenAI-compatible endpoints.
  - Keys are stored exclusively on the backend server (or via `.env`), never saved in browser storage or returned in plaintext API responses.
- **Multiplayer AI Chat Room**:
  - Collaborator rooms supporting simultaneous multi-model responses.
  - Real-time message actions, whisper mode (private AI messages), and token/coin telemetry.
- **AI Model Directory & Free API Discovery Engine**:
  - Searchable catalog organized across General AI, Coding, Reasoning, Research, Image, Video, Audio, Productivity, Automation, and Open-Source categories.
  - Automatic discovery directory for official free-tier AI developer platforms and rate limits.
- **Model Comparison Lab**:
  - Side-by-side benchmarking of output quality, response speed, latency, and cost per 1K tokens with exportable reports.
- **AI Agent Studio & Marketplace**:
  - Visual agent builder with configurable system prompts, temperature, assigned tools, and knowledge base documents.
- **Provider Connection Hub**:
  - Secure management of provider API connections and test diagnostics.
- **Knowledge Hub, Task Manager, Risk Management & Coin Manager**:
  - Workspace document management, agent-assigned workflow tasks, human-in-the-loop approval queues for high-risk actions, and room budget/coin controls.
- **Role-Based Access Control & Admin Panel**:
  - Authentication flows (sign-up, login, demo login, password reset), user profiles, theme switching (dark/light), and administrative oversight.

---

## Technologies Used

### Frontend
- **React 19** (`react`, `react-dom`)
- **TypeScript 7** (`typescript`)
- **Vite 8** (`vite`, `@vitejs/plugin-react`)
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`, `autoprefixer`)
- **Lucide React** (`lucide-react`) for icons
- **Motion** (`motion`) for UI transitions and animations

### Backend & Tooling
- **Express 4** (`express`) custom full-stack server (`server.ts`)
- **Google GenAI SDK** (`@google/genai`) for server-side Gemini inference
- **JSZip** (`jszip`) for full-project archive generation
- **dotenv** (`dotenv`) for environment configuration
- **tsx** (`tsx`) & **esbuild** (`esbuild`) for TypeScript server execution and bundling
- **File-backed Persistence**: JSON storage engine in `.data/db.json` (excluded from Git)

---

## Project Structure

```text
.
├── .env.example                 # Template for required environment variables
├── .gitignore                   # Git exclusion rules (secrets, node_modules, dist, .data)
├── LICENSE                      # MIT License
├── README.md                    # Project documentation
├── bun.lock                     # Dependency lockfile
├── index.html                   # HTML entry point & metadata
├── metadata.json                # Applet configuration & capabilities
├── package.json                 # Project scripts & dependencies
├── push_to_github.sh            # Helper script for authenticated Git push
├── server.ts                    # Express backend + Vite middleware + API routes
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite + React + Tailwind configuration
├── public/                      # Static public assets
└── src/
    ├── App.tsx                  # Root application shell & navigation
    ├── index.css                # Tailwind CSS global styles
    ├── main.tsx                 # React DOM bootstrap
    ├── components/
    │   ├── admin/               # AdminPanel
    │   ├── agents/              # AgentStudio
    │   ├── chat/                # MultiplayerChatRoom
    │   ├── compare/             # ComparisonLab
    │   ├── dashboard/           # MainDashboard
    │   ├── files/               # KnowledgeHub
    │   ├── layout/              # Header, Sidebar
    │   ├── modals/              # Auth, CreateRoom, GlobalSearch, Invite, AddModel/Provider, Notifications
    │   ├── models/              # ModelDirectory
    │   ├── providers/           # ProviderHub
    │   ├── risks/               # RiskManagement
    │   ├── settings/            # SettingsView
    │   ├── studio/              # StudioWorkspace, StudioFileExplorer, StudioDevChat, StudioLivePreview
    │   ├── tasks/               # TaskManager
    │   └── usage/               # UsageBilling
    ├── server/
    │   └── db.ts                # File-backed persistence & seed schemas
    ├── services/
    │   └── api.ts               # Typed frontend API client
    └── types/
        └── index.ts             # Shared TypeScript interfaces & types
```

---

## Dependencies

### Runtime Dependencies
| Package | Purpose |
| --- | --- |
| `@google/genai` | Official Google Gemini SDK |
| `@tailwindcss/vite` | Tailwind CSS v4 Vite integration |
| `@vitejs/plugin-react` | React fast refresh & JSX transform |
| `dotenv` | `.env` environment loading |
| `express` | Backend HTTP & API server |
| `jszip` | Project export packaging |
| `lucide-react` | Icon library |
| `motion` | Animation primitives |
| `react` / `react-dom` | Core UI framework |
| `vite` | Frontend bundler & dev server |

### Development Dependencies
- `@types/express`, `@types/node`, `@types/react`, `@types/react-dom`
- `autoprefixer`, `esbuild`, `tailwindcss`, `tsx`, `typescript`

---

## Installation & Running Locally

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### 1. Clone and Install Dependencies
```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
npm install
```

### 2. Environment Variable & API Key Setup
You can configure provider API keys in two ways:
1. **In the App UI (Recommended for local use)**: Open **Settings → API Key Management** (or **Provider Hub**) to add, update, live-test, or remove your own API key for each provider. Keys are stored server-side only and never exposed in browser storage or client responses.
2. **Via `.env` file**: Copy `.env.example` to `.env` (never commit `.env` to version control):
```bash
cp .env.example .env
```

Supported environment variables:
| Provider | Environment Variable |
| --- | --- |
| Google Gemini | `GEMINI_API_KEY` |
| OpenAI GPT | `OPENAI_API_KEY` |
| Anthropic Claude | `ANTHROPIC_API_KEY` |
| DeepSeek | `DEEPSEEK_API_KEY` |
| Groq Cloud | `GROQ_API_KEY` |
| Mistral AI | `MISTRAL_API_KEY` |
| xAI Grok | `XAI_API_KEY` |
| OpenRouter | `OPENROUTER_API_KEY` |
| Perplexity | `PERPLEXITY_API_KEY` |
| Together AI | `TOGETHER_API_KEY` |
| Fireworks AI | `FIREWORKS_API_KEY` |
| Hugging Face | `HUGGINGFACE_API_KEY` |
| Cohere | `COHERE_API_KEY` |
| AI21 Labs | `AI21_API_KEY` |
| Microsoft Azure AI | `AZURE_AI_API_KEY` |
| Replicate | `REPLICATE_API_TOKEN` |
| Ollama (Local) | `OLLAMA_BASE_URL` (default `http://localhost:11434`) |

```env
# Example .env entries (add only the providers you use)
GEMINI_API_KEY=""
OPENAI_API_KEY=""
ANTHROPIC_API_KEY=""
APP_URL="http://localhost:3000"
PORT=3000
```

> **Note:** Even without external provider keys configured, the platform includes a Demo Login and interactive Demo Mode for exploring all workspaces.

### 3. Run Locally in Development Mode
```bash
npm run dev
```
The full-stack Express + Vite server will start on `http://localhost:3000`.

### 4. Type-Check / Lint
```bash
npm run lint
```

---

## Build Instructions

To compile the optimized production frontend bundle into `dist/`:
```bash
npm run build
```

You can inspect the compiled bundle locally or run the production server using:
```bash
NODE_ENV=production npm start
```

---

## Deployment Instructions

MULTIPLAYER AI runs as a unified Node.js/Express application serving both `/api/*` endpoints and the Vite-built static frontend (`dist/`):

1. Build the frontend assets:
   ```bash
   npm install
   npm run build
   ```
2. Set production environment variables on your hosting provider (Google Cloud Run, Railway, Render, Fly.io, AWS, or a VPS):
   - `NODE_ENV=production`
   - `PORT=3000` (or the platform-assigned port)
   - `GEMINI_API_KEY=<your-secret-key>`
   - `APP_URL=<your-deployed-https-url>`
3. Start the production server:
   ```bash
   npm start
   ```
   Ensure the container or host has write permission for `.data/` if using the built-in JSON persistence layer, or mount a persistent volume at `.data/`.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file in the root directory for full details.

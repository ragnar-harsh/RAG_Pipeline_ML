
Questions - 
1. What are the two main components of Transformer Architecture?
2. How many layers does the base Transformer model use in both encoder and decoder?
3. What is the dimentionality (dmodel) used in the base transformer model?



# README.md

```markdown
# RAG Chat Assistant

A React-based chat interface for querying documents through a Retrieval-Augmented Generation (RAG) backend. Built with Material-UI, featuring a neon-glassmorphism dark theme, multi-agent support, and Markdown-rendered answers with source citations.

![RAG Chat Assistant](/artifacts/image.png)
![RAG Chat Bot](/artifacts/Screenshot 2026-12-06 225233.png)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- 💬 **Chat interface** with streaming-style loading states and message bubbles
- 🤖 **Multi-agent support** — route queries to different RAG agents (General, Research, Code, Legal)
- 📚 **Document-grounded answers** — responses cite the source chunks they were derived from
- 📝 **Markdown rendering** — headings, bold, lists, tables, and inline code render properly (via `react-markdown` + `remark-gfm`)
- 🌈 **Neon-glassmorphism UI** — dark theme with cyan/magenta accents, built on MUI
- 📱 **Responsive layout** — collapsible sidebar and config panel on mobile
- ⚠️ **Inline error handling** — failed requests show a styled error bubble instead of breaking the chat
- 🔍 **Configurable retrieval depth** (`k`) and agent selection

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| UI Library | Material-UI (MUI) v5 |
| Icons | `@mui/icons-material` |
| Markdown | `react-markdown`, `remark-gfm` |
| HTTP | `fetch` / service layer (`DocumentService`) |
| Styling | MUI `sx` prop, CSS-in-JS |

---

## Screenshots

### Main chat view
![Main chat](./screenshots/main.png)

<!-- Replace with your screenshot -->

### Markdown-rendered answer with sources
![Answer with sources](./screenshots/answer.png)

<!-- Replace with your screenshot -->

### Mobile layout
![Mobile view](./screenshots/mobile.png)

<!-- Replace with your screenshot -->

### Error state
![Error state](./screenshots/error.png)

<!-- Replace with your screenshot -->

> **Tip:** Place screenshots in a `screenshots/` folder at the project root. Use consistent dimensions (e.g., 1280×800) for a clean look.

---

## Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x (or `yarn` / `pnpm`)
- A running **RAG backend** exposing `/api/v1/RAG/query` (see [API Reference](#api-reference))

---

## Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd rag-chat-assistant

# 2. Install dependencies
npm install

# 3. Install markdown dependencies (if not already in package.json)
npm install react-markdown remark-gfm

# 4. Start the dev server
npm start
```

The app will open at `http://localhost:3000`.

---

## Configuration

### Environment variables

Create a `.env` file at the project root:

```env
# Base URL of the RAG backend
REACT_APP_API_BASE_URL=http://localhost:8000

# Default agent id used when none is selected
REACT_APP_DEFAULT_AGENT_ID=1

# Number of source chunks to retrieve per query
REACT_APP_RAG_K=3
```

> ⚠️ React only exposes variables prefixed with `REACT_APP_`. Restart the dev server after changing `.env`.

### Agent mapping

The UI maps agent keys to backend numeric ids. Edit `AGENT_ID_MAP` in `components/ChatWindow.jsx`:

```js
const AGENT_ID_MAP = {
  general: 1,
  research: 2,
  code: 3,
  legal: 4,
};
```

Ensure these match the `agent_id` values your backend expects.

---

## Usage

1. **Select an agent** from the sidebar (or use the default).
2. **Type a question** in the input box and press **Enter** (or click the send button). Use **Shift+Enter** for a new line.
3. The assistant replies with a Markdown-formatted answer and **source chips** referencing the retrieved document chunks.
4. Toggle the **config panel** (gear icon) to adjust retrieval settings.
5. On mobile, use the **hamburger menu** to open the sidebar.

### Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `Esc` | (optional) Clear input |

---

## Project Structure

```
rag-chat-assistant/
├── public/
│   └── index.html
├── screenshots/              # 📸 add your screenshots here
│   ├── main.png
│   ├── answer.png
│   ├── mobile.png
│   └── error.png
├── src/
│   ├── components/
│   │   ├── ChatWindow.jsx    # Main chat component (this file)
│   │   ├── Sidebar.jsx       # Agent/chat list
│   │   └── ConfigPanel.jsx   # Retrieval settings
│   ├── services/
│   │   ├── apiClient.js      # Axios/fetch wrapper
│   │   └── DocumentService.js# RAG query service
│   ├── theme.js              # MUI dark theme
│   ├── App.jsx
│   └── index.js
├── .env
├── package.json
└── README.md
```

---

## API Reference

### `POST /api/v1/RAG/query`

Query the RAG backend for an answer grounded in indexed documents.

**Request body**

```json
{
  "agent_id": 2,
  "query": "Do you know about Transformer Architecture",
  "k": 3
}
```

| Field | Type | Description |
|-------|------|-------------|
| `agent_id` | `number` | Target agent id |
| `query` | `string` | User question |
| `k` | `number` | Number of source chunks to retrieve |

**Response body**

```json
{
  "file_id": "doc_f760430db3804187acee76979b427589",
  "query": "Do you know about Transformer Architecture",
  "answer": "**Yes** – the provided documents describe...",
  "sources": [
    {
      "content": "6.2 Model Variations ...",
      "metadata": {}
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `file_id` | `string` | Identifier of the query/document set |
| `query` | `string` | Echo of the original query |
| `answer` | `string` | Markdown-formatted answer |
| `sources` | `array` | Retrieved chunks with `content` and `metadata` |

**Example (curl)**

```bash
curl -X POST http://localhost:8000/api/v1/RAG/query \
  -H "Content-Type: application/json" \
  -d '{"agent_id":2,"query":"What are embeddings?","k":3}'
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Run the app in development mode at `http://localhost:3000` |
| `npm run build` | Build a production bundle into `build/` |
| `npm test` | Run the test suite (if configured) |
| `npm run eject` | ⚠️ Eject CRA config (irreversible) |

---

## Troubleshooting

### `payload is not defined` / `resolvedAgentId is not defined`

Scope error — `payload` must be declared **inside** `handleSend`, *after* `resolvedAgentId` and `query` are defined. See the corrected `handleSend` in `ChatWindow.jsx`.

### Markdown renders as raw text (`*`, `**`, `|`)

`react-markdown` isn't being applied. Confirm both:

```jsx
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

<ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
```

Tables specifically require `remark-gfm`.

### `Couldn't reach the knowledge base`

- Confirm the backend is running and the URL in `.env` (`REACT_APP_API_BASE_URL`) is correct.
- Check the browser **Network** tab for the failing request.
- Verify CORS is enabled on the backend for your dev origin.
- Ensure `agent_id` passed is valid for the backend.

### CORS errors

Add your dev origin (`http://localhost:3000`) to the backend's allowed origins, or use a proxy in `package.json`:

```json
"proxy": "http://localhost:8000"
```

### Screenshots not showing in README

- Confirm files exist in `screenshots/`.
- Use relative paths (`./screenshots/main.png`), not absolute.
- On GitHub, filenames are case-sensitive.

---

## Contributing

1. Fork the repo and create a feature branch:
   ```bash
   git checkout -b feature/my-feature
   ```
2. Commit your changes with clear messages.
3. Push and open a Pull Request.

Please keep the neon-glassmorphism theme consistent and add screenshots for UI changes.

---

## License

This project is licensed under the **MIT License**. See [LICENSE](./LICENSE) for details.

---

## Acknowledgements

- [Material-UI](https://mui.com/) for the component library
- [react-markdown](https://github.com/remarkjs/react-markdown) and [remark-gfm](https://github.com/remarkjs/remark-gfm) for Markdown rendering
- The RAG backend team for the `/api/v1/RAG/query` endpoint
```

---

## How to attach screenshots

1. Create a `screenshots/` folder at the project root:
   ```bash
   mkdir screenshots
   ```
2. Drop in your images (`main.png`, `answer.png`, `mobile.png`, `error.png`).
3. The Markdown already references them via `./screenshots/<name>.png`.
4. **On GitHub**, you can also drag-and-drop images directly into the README editor — GitHub auto-generates a hosted URL and inserts the `![](...)` line for you.

If you want the screenshots inline in a specific place (e.g., right under Features), move the `![...](...)` lines there — the `Screenshots` section is just a convenient central gallery.
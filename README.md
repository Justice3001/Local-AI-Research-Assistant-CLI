# Research CLI

Local AI research assistant — summarize PDFs, ask questions, export conversations.

Works entirely offline using [Ollama](https://ollama.com) for local LLM inference.

## Install

```bash
npm install -g .
```

Or run directly:

```bash
npx tsx src/index.ts <command>
```

## Usage

```bash
# Summarize a PDF
research summarize paper.pdf

# Ask follow-up questions
research ask "What methodology did they use?"
research ask "What are the limitations?"

# Export the conversation
research export markdown
research export markdown --output my-notes.md

# Configuration
research config
research config set model llama3.1

# Check setup
research status
```

## Requirements

- [Ollama](https://ollama.com) running locally with a model pulled
- Node.js 20+

### Quick Setup

```bash
# Install Ollama (macOS/Linux)
curl -fsSL https://ollama.com/install.sh | sh

# Pull a model
ollama pull llama3.2

# Verify
ollama serve
```

## Commands

| Command | Description |
|---|---|
| `summarize <file>` | Extract and summarize a PDF |
| `ask <question>` | Ask about the current document |
| `export [format]` | Export session as markdown |
| `config [set] [key] [value]` | View or set configuration |
| `status` | Check connection and active session |

## How It Works

1. **summarize** — extracts text from a PDF, sends it to a local Ollama model with a summarization prompt, and streams the response
2. **ask** — maintains conversation context from the document and previous exchanges, streams answers
3. **export** — writes the full session summary + Q&A to a markdown file

All sessions are stored locally in `~/.research/`.

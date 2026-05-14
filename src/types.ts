export interface Exchange {
  question: string
  answer: string
  timestamp: string
}

export interface Session {
  id: string
  createdAt: string
  document: {
    filename: string
    text: string
    summary?: string
  }
  exchanges: Exchange[]
}

export interface Config {
  model: string
  ollamaHost: string
}

export interface OllamaGenerateResponse {
  model: string
  created_at: string
  response: string
  done: boolean
}

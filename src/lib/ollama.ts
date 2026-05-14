import { Config, OllamaGenerateResponse } from '../types.js'

export class Ollama {
  private host: string
  private model: string

  constructor(config: Config) {
    this.host = config.ollamaHost.replace(/\/+$/, '')
    this.model = config.model
  }

  async checkConnection(): Promise<boolean> {
    try {
      const res = await fetch(`${this.host}/api/tags`, { signal: AbortSignal.timeout(5000) })
      return res.ok
    } catch {
      return false
    }
  }

  async listModels(): Promise<string[]> {
    const res = await fetch(`${this.host}/api/tags`)
    const data = (await res.json()) as { models: { name: string }[] }
    return data.models.map((m) => m.name)
  }

  async generate(
    prompt: string,
    onToken?: (token: string) => void,
  ): Promise<string> {
    const res = await fetch(`${this.host}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        prompt,
        stream: true,
      }),
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`Ollama error (${res.status}): ${text}`)
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let full = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter(Boolean)

      for (const line of lines) {
        try {
          const parsed = JSON.parse(line) as OllamaGenerateResponse
          full += parsed.response
          onToken?.(parsed.response)
        } catch {
          // skip malformed lines
        }
      }
    }

    return full
  }
}

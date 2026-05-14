import { readFileSync } from 'fs'
import pdf from 'pdf-parse'

export async function extractText(filePath: string): Promise<{
  text: string
  pages: number
  title?: string
}> {
  const buffer = readFileSync(filePath)
  const data = await pdf(buffer)

  return {
    text: data.text,
    pages: data.numpages,
    title: data.info?.Title || undefined,
  }
}

const CHARS_PER_TOKEN = 4
const MAX_TOKENS = 12_000

export function truncateDocument(text: string): string {
  const estimatedTokens = Math.ceil(text.length / CHARS_PER_TOKEN)
  if (estimatedTokens <= MAX_TOKENS) return text

  const maxChars = MAX_TOKENS * CHARS_PER_TOKEN
  return (
    text.slice(0, maxChars) +
    `\n\n[Content truncated. Estimated ${estimatedTokens} tokens exceeds ${MAX_TOKENS} token limit.]`
  )
}

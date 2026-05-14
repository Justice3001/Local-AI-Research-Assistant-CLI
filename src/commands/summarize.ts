import chalk from 'chalk'
import { extractText, truncateDocument } from '../lib/pdf.js'
import { Ollama } from '../lib/ollama.js'
import { createSession, getConfig } from '../lib/store.js'
import { Spinner } from '../lib/spinner.js'

export async function summarize(filePath: string) {
  const config = getConfig()
  const ollama = new Ollama(config)

  const spin = new Spinner()

  spin.start('Extracting text from PDF...')
  const doc = await extractText(filePath)
  const truncated = truncateDocument(doc.text)
  spin.stop()

  const estimatedTokens = Math.ceil(truncated.length / 4)
  console.log(chalk.dim(`  ${doc.pages} pages · ~${estimatedTokens.toLocaleString()} tokens`))
  if (doc.title) console.log(chalk.dim(`  Title: ${doc.title}`))
  if (truncated.length < doc.text.length) {
    console.log(chalk.yellow('  ⚠ Document truncated to fit model context'))
  }
  console.log()

  const session = createSession(filePath, truncated)

  const prompt = `You are a precise research assistant. Summarize the following document concisently.

Focus on:
- Main topic and purpose
- Key findings or arguments
- Methodology (if applicable)
- Conclusions

Document:
${truncated}

Write a clear, well-structured summary in plain text.`

  spin.start('Generating summary...')
  let summary = ''

  try {
    summary = await ollama.generate(prompt, (token) => {
      if (!spin.isSpinning) process.stdout.write(token)
    })
  } catch (err: any) {
    spin.stop()
    if (err.message?.includes('ECONNREFUSED') || err.message?.includes('fetch failed')) {
      console.error(chalk.red('Could not connect to Ollama.'))
      console.error(chalk.dim('Make sure Ollama is running: https://ollama.com'))
      process.exit(1)
    }
    throw err
  }

  spin.stop()
  session.document.summary = summary
  console.log(chalk.green('\n✓ Summary complete'))
  console.log()
  console.log(chalk.dim('─── Summary ───'))
  console.log(summary.trim())

  console.log()
  console.log(chalk.dim('Run `research ask "your question"` to ask follow-up questions.'))
}

import chalk from 'chalk'
import { Ollama } from '../lib/ollama.js'
import { loadSession, addExchange, getConfig } from '../lib/store.js'
import { Spinner } from '../lib/spinner.js'

export async function ask(question: string) {
  const session = loadSession()
  if (!session) {
    console.error(chalk.red('No active session.'))
    console.error(chalk.dim('Run `research summarize <file.pdf>` first.'))
    process.exit(1)
  }

  const config = getConfig()
  const ollama = new Ollama(config)

  let context = `Document: ${session.document.filename}\n\n`
  context += session.document.text

  if (session.document.summary) {
    context = context.replace(session.document.text, `[Summary: ${session.document.summary}]\n\nFull text follows:\n${session.document.text}`)
  }

  const historyText = session.exchanges
    .map((e) => `Q: ${e.question}\nA: ${e.answer}`)
    .join('\n\n')

  const prompt = `You are a research assistant. Answer the question based on the provided document context.

Context:
${context}

${historyText ? `Previous conversation:\n${historyText}\n\n` : ''}Question: ${question}

Answer concisely and cite relevant parts from the document.`

  const spin = new Spinner()
  spin.start('Thinking...')
  let answer = ''

  try {
    answer = await ollama.generate(prompt, (token) => {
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
  addExchange(session, question, answer)

  console.log(chalk.green('\n✓ Answered'))
  console.log()
  console.log(chalk.dim('─── Answer ───'))
  console.log(answer.trim())
}

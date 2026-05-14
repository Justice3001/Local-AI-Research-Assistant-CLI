import { writeFileSync } from 'fs'
import { join, resolve } from 'path'
import chalk from 'chalk'
import { loadSession } from '../lib/store.js'

export async function exportMarkdown(outputPath?: string) {
  const session = loadSession()
  if (!session) {
    console.error(chalk.red('No active session to export.'))
    console.error(chalk.dim('Run `research summarize <file.pdf>` first.'))
    process.exit(1)
  }

  const lines: string[] = []
  lines.push(`# Research Session`)
  lines.push('')
  lines.push(`**Document:** ${session.document.filename}`)
  lines.push(`**Date:** ${new Date(session.createdAt).toLocaleString()}`)
  lines.push(`**Exchanges:** ${session.exchanges.length}`)
  lines.push('')
  lines.push('---')
  lines.push('')

  if (session.document.summary) {
    lines.push('## Summary')
    lines.push('')
    lines.push(session.document.summary.trim())
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  for (const [i, exchange] of session.exchanges.entries()) {
    lines.push(`## Q${i + 1}: ${exchange.question}`)
    lines.push('')
    lines.push(exchange.answer.trim())
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  if (session.exchanges.length === 0) {
    lines.push('_No questions asked yet._')
    lines.push('')
  }

  const md = lines.join('\n')
  const path = outputPath || `research-${session.id}.md`

  writeFileSync(path, md, 'utf-8')
  console.log(chalk.green(`✓ Exported to ${resolve(path)}`))
}

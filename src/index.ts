#!/usr/bin/env node

import { Command } from 'commander'
import { summarize } from './commands/summarize.js'
import { ask } from './commands/ask.js'
import { exportMarkdown } from './commands/export.js'
import { showConfig, setConfig } from './commands/config.js'
import { status } from './commands/status.js'

const program = new Command()

program
  .name('research')
  .description('Local AI research assistant — summarize PDFs, ask questions, export conversations')
  .version('1.0.0')

program
  .command('summarize')
  .description('Extract and summarize a PDF document')
  .argument('<file>', 'path to PDF file')
  .action(summarize)

program
  .command('ask')
  .description('Ask a question about the current document')
  .argument('<question>', 'your question')
  .action(ask)

program
  .command('export')
  .description('Export the current session')
  .argument('[format]', 'export format', 'markdown')
  .option('-o, --output <path>', 'output file path')
  .action((format, options) => {
    if (format === 'markdown') {
      exportMarkdown(options.output)
    } else {
      console.error(`Unknown format: ${format}. Supported: markdown`)
      process.exit(1)
    }
  })

program
  .command('config')
  .description('View or set configuration')
  .argument('[action]', 'get or set', 'get')
  .argument('[key]', 'config key')
  .argument('[value]', 'config value')
  .action((action, key, value) => {
    if (action === 'set' && key && value) {
      setConfig(key, value)
    } else {
      showConfig()
    }
  })

program
  .command('status')
  .description('Check Ollama connection and active session')
  .action(status)

program.parse()

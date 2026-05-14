import chalk from 'chalk'
import { Ollama } from '../lib/ollama.js'
import { getConfig, loadSession } from '../lib/store.js'
import { Spinner } from '../lib/spinner.js'

export async function status() {
  const config = getConfig()
  const ollama = new Ollama(config)

  const spin = new Spinner()
  spin.start('Checking Ollama connection...')

  let connected = false
  let models: string[] = []

  try {
    connected = await ollama.checkConnection()
    if (connected) {
      models = await ollama.listModels()
    }
  } catch {
    connected = false
  }

  spin.stop()

  console.log(chalk.bold('Research CLI — Status'))
  console.log()
  console.log(`  ${chalk.dim('Ollama')}      ${connected ? chalk.green('connected') : chalk.red('not reachable')}`)
  console.log(`  ${chalk.dim('Host')}       ${config.ollamaHost}`)
  console.log(`  ${chalk.dim('Model')}      ${config.model}`)

  if (connected) {
    const hasModel = models.some((m) => m.startsWith(config.model))
    console.log(`  ${chalk.dim('Models')}     ${models.length} available`)
    if (!hasModel) {
      console.log(`  ${chalk.yellow(`  ⚠ "${config.model}" not found. Run: ollama pull ${config.model}`)}`)
    }
    console.log()
    console.log(chalk.dim('Available models:'))
    for (const m of models) {
      console.log(`  ${m === config.model || m.startsWith(config.model + ':') ? chalk.green('→ ' + m) : '  ' + m}`)
    }
  }

  const session = loadSession()
  if (session) {
    console.log()
    console.log(chalk.dim('Active session:'))
    console.log(`  Document: ${session.document.filename}`)
    console.log(`  Exchanges: ${session.exchanges.length}`)
    console.log(`  Created:   ${new Date(session.createdAt).toLocaleString()}`)
  }
}

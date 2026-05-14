import chalk from 'chalk'
import { getConfig, updateConfig } from '../lib/store.js'

export function showConfig() {
  const config = getConfig()
  console.log(chalk.bold('Current configuration:'))
  console.log(`  ${chalk.dim('model')}      ${config.model}`)
  console.log(`  ${chalk.dim('ollamaHost')} ${config.ollamaHost}`)
  console.log()
  console.log(chalk.dim('Set values with: research config set <key> <value>'))
}

export function setConfig(key: string, value: string) {
  if (key !== 'model' && key !== 'ollamaHost') {
    console.error(chalk.red(`Unknown config key: ${key}`))
    console.error(chalk.dim('Valid keys: model, ollamaHost'))
    process.exit(1)
  }
  updateConfig(key, value)
  console.log(chalk.green(`✓ ${key} set to "${value}"`))
}

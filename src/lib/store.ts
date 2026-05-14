import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { homedir } from 'os'
import Conf from 'conf'
import { Session, Exchange, Config } from '../types.js'

const DATA_DIR = join(homedir(), '.research')
const SESSION_FILE = join(DATA_DIR, 'session.json')
const HISTORY_DIR = join(DATA_DIR, 'history')

function ensureDir(dir: string) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

function loadJSON<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, 'utf-8')) as T
  } catch {
    return null
  }
}

function saveJSON(path: string, data: unknown) {
  ensureDir(dirname(path))
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf-8')
}

export function getConfig(): Config {
  const conf = new Conf<Config>({
    projectName: 'research',
    defaults: {
      model: 'llama3.2',
      ollamaHost: 'http://localhost:11434',
    },
  })
  return {
    model: conf.get('model'),
    ollamaHost: conf.get('ollamaHost'),
  }
}

export function updateConfig(key: 'model' | 'ollamaHost', value: string) {
  const conf = new Conf<Config>({ projectName: 'research' })
  conf.set(key, value)
}

export function loadSession(): Session | null {
  return loadJSON<Session>(SESSION_FILE)
}

export function saveSession(session: Session) {
  saveJSON(SESSION_FILE, session)
}

export function createSession(filename: string, text: string): Session {
  const session: Session = {
    id: new Date().toISOString().replace(/[:.]/g, '-'),
    createdAt: new Date().toISOString(),
    document: { filename, text },
    exchanges: [],
  }
  saveSession(session)
  return session
}

export function addExchange(session: Session, question: string, answer: string): Session {
  const exchange: Exchange = {
    question,
    answer,
    timestamp: new Date().toISOString(),
  }
  session.exchanges.push(exchange)
  saveSession(session)
  return session
}

export function getSessionHistory(): { id: string; filename: string; date: string }[] {
  ensureDir(HISTORY_DIR)
  const files = readdirSync(HISTORY_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse()
  return files.map((f) => {
    const session = loadJSON<Session>(join(HISTORY_DIR, f))
    return {
      id: f.replace('.json', ''),
      filename: session?.document.filename ?? 'unknown',
      date: session?.createdAt ?? f,
    }
  })
}

import { readdirSync } from 'fs'

export function archiveSession() {
  ensureDir(HISTORY_DIR)
  const session = loadSession()
  if (session) {
    saveJSON(join(HISTORY_DIR, `${session.id}.json`), session)
  }
}

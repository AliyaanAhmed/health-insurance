export type PersistedBrokerState = {
  quotes: unknown[]
  messages: Record<string, unknown[]>
  audit: unknown[]
  notifications: unknown[]
  role: string
  lang: string
  aiPrefs: Record<string, boolean>
}

export type BrokerSnapshot = {
  savedAt: string
  state: PersistedBrokerState
}

const storageKey = (userKey: string) => `insureai-broker-data:${userKey.toLowerCase()}`

export function restoreDates(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(restoreDates)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, restoreDates(entry)]),
    )
  }
  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/.test(value)
  ) {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) return date
  }
  return value
}

function parseSnapshot(value: unknown): BrokerSnapshot | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<BrokerSnapshot>
  if (!candidate.savedAt || !candidate.state || typeof candidate.state !== 'object') return null
  const state = restoreDates(candidate.state) as PersistedBrokerState
  if (!Array.isArray(state.quotes)) return null
  return { savedAt: candidate.savedAt, state }
}

export function readLocalBrokerSnapshot(userKey: string): BrokerSnapshot | null {
  try {
    const value = window.localStorage.getItem(storageKey(userKey))
    return value ? parseSnapshot(JSON.parse(value)) : null
  } catch {
    return null
  }
}

export function writeLocalBrokerSnapshot(userKey: string, snapshot: BrokerSnapshot) {
  try {
    window.localStorage.setItem(storageKey(userKey), JSON.stringify(snapshot))
  } catch {
    // The development JSON API remains available when browser storage is disabled.
  }
}

export async function readRemoteBrokerSnapshot(userKey: string): Promise<BrokerSnapshot | null> {
  try {
    const response = await fetch(`/api/mock/broker-state/${encodeURIComponent(userKey)}`)
    if (!response.ok) return null
    const result = (await response.json()) as { data?: unknown }
    return parseSnapshot(result.data)
  } catch {
    return null
  }
}

let remoteWriteQueue: Promise<void> = Promise.resolve()

export function writeRemoteBrokerSnapshot(userKey: string, snapshot: BrokerSnapshot) {
  remoteWriteQueue = remoteWriteQueue.then(async () => {
    try {
      await fetch(`/api/mock/broker-state/${encodeURIComponent(userKey)}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(snapshot),
      })
    } catch {
      // Local storage keeps the demo usable if the Vite mock API is unavailable.
    }
  })
  return remoteWriteQueue
}

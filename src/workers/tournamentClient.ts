import type { RuleStrategy } from '@/engine/rules/types'
import type { TournamentOptions, TournamentResult } from '@/engine/tournament/tournament'
import type { TournamentRequest, TournamentResponse } from './tournamentMessages'

/** Kullanıcı turnuvayı durdurduğunda atılır; UI bunu hata olarak göstermez. */
export class TournamentCancelled extends Error {
  constructor() {
    super('Turnuva iptal edildi')
    this.name = 'TournamentCancelled'
  }
}

export interface TournamentRun {
  /** Sonuç; iptal edilirse `TournamentCancelled` ile reddedilir. */
  readonly promise: Promise<TournamentResult>
  /** Çalışan turnuvayı durdurur — worker anında sonlandırılır. */
  readonly cancel: () => void
}

export interface TournamentConfig {
  readonly builtInIds: readonly string[]
  readonly customStrategies: readonly RuleStrategy[]
  readonly options: TournamentOptions
}

/**
 * Turnuvayı bir Web Worker'da başlatır ve ilerlemeyi bildirir.
 *
 * Her çağrı kendi worker'ını kurup iş bitince kapatır: turnuvalar seyrek
 * çalıştırıldığı için worker havuzu tutmanın karmaşıklığı gereksiz olurdu.
 */
export function startTournament(
  config: TournamentConfig,
  onProgress?: (completed: number, total: number) => void,
): TournamentRun {
  const worker = new Worker(new URL('./tournament.worker.ts', import.meta.url), {
    type: 'module',
  })

  let settle: (() => void) | null = null
  let cancel = () => {}

  const promise = new Promise<TournamentResult>((resolve, reject) => {
    // Worker'ı iki kez sonlandırmayı ve çözülmüş promise'i tekrar çözmeyi önler.
    settle = () => {
      settle = null
      worker.terminate()
    }

    cancel = () => {
      if (!settle) return
      settle()
      reject(new TournamentCancelled())
    }

    worker.onmessage = (event: MessageEvent<TournamentResponse>) => {
      const message = event.data
      if (message.type === 'progress') {
        onProgress?.(message.completed, message.total)
        return
      }
      if (!settle) return

      settle()
      if (message.type === 'done') resolve(message.result)
      else reject(new Error(message.message))
    }

    worker.onerror = (event) => {
      if (!settle) return
      settle()
      reject(new Error(event.message || 'Worker hatası'))
    }

    worker.postMessage({ type: 'run', ...config } satisfies TournamentRequest)
  })

  return { promise, cancel }
}

import type { RuleStrategy } from '@/engine/rules/types'
import type { TournamentOptions, TournamentResult } from '@/engine/tournament/tournament'

/**
 * Worker ile ana thread arasındaki sözleşme.
 *
 * Mesajlar `postMessage` ile kopyalandığı için her şey JSON'a çevrilebilir
 * olmalı: hazır stratejiler kimlikle, kullanıcı stratejileri düz kural nesnesi
 * olarak taşınır. Fonksiyon gönderilemez — kurallar worker içinde derlenir.
 */

export interface TournamentRequest {
  readonly type: 'run'
  readonly builtInIds: readonly string[]
  readonly customStrategies: readonly RuleStrategy[]
  readonly options: TournamentOptions
}

export type TournamentResponse =
  | { readonly type: 'progress'; readonly completed: number; readonly total: number }
  | { readonly type: 'done'; readonly result: TournamentResult }
  | { readonly type: 'error'; readonly message: string }

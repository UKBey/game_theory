import { p as payoffPair } from '@/engine/core/payoff'
import type { NormalFormGame, PayoffPair } from '@/engine/core/types'
import type { RuleStrategy } from '@/engine/rules/types'
import { isRecord, numberIn, oneOf, stringsFrom } from '@/lib/useShare'
import { strategyLibrary } from '@/engine/strategies/library'
import { evolutionaryGames } from '@/engine/evolution/games'
import { classicGames } from '@/engine/games/classic'

/**
 * URL'den gelen durumun doğrulanması.
 *
 * Paylaşılan bağlantı kullanıcı tarafından düzenlenebilir ve eski sürümlerden
 * kalmış olabilir. Bu yüzden gelen veri asla doğrudan store'a yazılmıyor: her
 * alan tip ve aralık kontrolünden geçiyor, tanınmayan değerler sessizce
 * varsayılana düşüyor. Bozuk bir link uygulamayı çökertmemeli.
 */

const STRATEGY_IDS = strategyLibrary.map((strategy) => strategy.id)

function toMatrix(value: unknown): PayoffPair[][] | null {
  if (!Array.isArray(value) || value.length < 2) return null

  const rows: PayoffPair[][] = []
  for (const row of value) {
    if (!Array.isArray(row) || row.length < 2) return null
    const cells: PayoffPair[] = []
    for (const cell of row) {
      if (!isRecord(cell)) return null
      const { row: r, col: c } = cell
      if (typeof r !== 'number' || typeof c !== 'number') return null
      if (!Number.isFinite(r) || !Number.isFinite(c)) return null
      cells.push(payoffPair(r, c))
    }
    rows.push(cells)
  }
  // Satırlar eşit uzunlukta olmalı; değilse çözücü anlamsız sonuç üretir.
  return rows.every((r) => r.length === rows[0]!.length) ? rows : null
}

export function parseMatrixShare(value: unknown): NormalFormGame | null {
  if (!isRecord(value)) return null

  // Hazır oyun kimliği geldiyse doğrudan onu döndür. Kullanıcı matrisi
  // değiştirdiği anda oyun "custom" olduğu için, tanınan bir kimlik matrisin
  // hiç düzenlenmediği anlamına gelir. Bu sayede oyunun açıklaması da korunur —
  // yeniden kurulan nesnede `descriptionKey` kaybolurdu.
  const preset = classicGames.find((game) => game.id === value.id)
  if (preset) return preset

  const matrix = toMatrix(value.matrix)
  const rowMoves = stringsFrom(value.rowMoves)
  const colMoves = stringsFrom(value.colMoves)
  if (!matrix || !rowMoves || !colMoves) return null
  if (rowMoves.length !== matrix.length || colMoves.length !== matrix[0]!.length) return null

  return {
    id: typeof value.id === 'string' ? value.id : 'custom',
    nameKey: typeof value.nameKey === 'string' ? value.nameKey : 'matrix.custom',
    rowMoves,
    colMoves,
    matrix,
  }
}

export interface TournamentShare {
  selectedIds: string[]
  customStrategies: RuleStrategy[]
  rounds: number
  repetitions: number
  noise: number
  seed: number
  includeSelfPlay: boolean
}

/** Kural tabanlı stratejiler serbest biçimli; yalnızca güvenli iskeleti kabul ediyoruz. */
function toCustomStrategies(value: unknown): RuleStrategy[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((entry, index): RuleStrategy[] => {
    if (!isRecord(entry)) return []
    const rules = Array.isArray(entry.rules) ? entry.rules : []
    const safeRules = rules.flatMap((rule, ruleIndex) => {
      if (!isRecord(rule) || !isRecord(rule.condition)) return []
      if (typeof rule.condition.type !== 'string' || typeof rule.action !== 'string') return []
      return [
        {
          id: typeof rule.id === 'string' ? rule.id : `shared-${index}-${ruleIndex}`,
          condition: rule.condition as RuleStrategy['rules'][number]['condition'],
          action: rule.action as RuleStrategy['rules'][number]['action'],
        },
      ]
    })

    return [
      {
        id: typeof entry.id === 'string' ? entry.id : `shared-${index}`,
        name: typeof entry.name === 'string' ? entry.name : `Shared ${index + 1}`,
        rules: safeRules,
        fallback: entry.fallback === 1 ? 1 : 0,
      },
    ]
  })
}

export function parseTournamentShare(
  value: unknown,
  defaults: TournamentShare,
): TournamentShare | null {
  if (!isRecord(value)) return null

  return {
    selectedIds: stringsFrom(value.selectedIds, STRATEGY_IDS) ?? defaults.selectedIds,
    customStrategies: toCustomStrategies(value.customStrategies),
    rounds: numberIn(value.rounds, 1, 2000, defaults.rounds),
    repetitions: numberIn(value.repetitions, 1, 200, defaults.repetitions),
    noise: numberIn(value.noise, 0, 0.5, defaults.noise),
    seed: numberIn(value.seed, 0, 999999, defaults.seed),
    includeSelfPlay:
      typeof value.includeSelfPlay === 'boolean' ? value.includeSelfPlay : defaults.includeSelfPlay,
  }
}

export interface SpatialShare {
  size: number
  neighborhood: 'moore' | 'vonNeumann'
  updateRule: 'imitateBest' | 'fermi'
  temptation: number
  initialPattern: 'random' | 'singleDefector'
  cooperatorRatio: number
  seed: number
}

export function parseSpatialShare(value: unknown, defaults: SpatialShare): SpatialShare | null {
  if (!isRecord(value)) return null

  return {
    size: numberIn(value.size, 20, 200, defaults.size),
    neighborhood: oneOf(value.neighborhood, ['moore', 'vonNeumann'] as const, defaults.neighborhood),
    updateRule: oneOf(value.updateRule, ['imitateBest', 'fermi'] as const, defaults.updateRule),
    temptation: numberIn(value.temptation, 1, 2, defaults.temptation),
    initialPattern: oneOf(
      value.initialPattern,
      ['random', 'singleDefector'] as const,
      defaults.initialPattern,
    ),
    cooperatorRatio: numberIn(value.cooperatorRatio, 0, 1, defaults.cooperatorRatio),
    seed: numberIn(value.seed, 0, 999999, defaults.seed),
  }
}

export interface EvolutionShare {
  source: 'game' | 'ecology'
  gameId: string
  strategyIds: string[]
  shares: number[]
  duration: number
  rounds: number
  noise: number
}

export function parseEvolutionShare(
  value: unknown,
  defaults: EvolutionShare,
): EvolutionShare | null {
  if (!isRecord(value)) return null

  const gameIds = evolutionaryGames.map((game) => game.id)
  const shares = Array.isArray(value.shares)
    ? value.shares.filter((share): share is number => typeof share === 'number' && share >= 0)
    : null

  return {
    source: oneOf(value.source, ['game', 'ecology'] as const, defaults.source),
    gameId: oneOf(value.gameId, gameIds, defaults.gameId),
    strategyIds: stringsFrom(value.strategyIds, STRATEGY_IDS) ?? defaults.strategyIds,
    // Paylar en az iki strateji içermeli; aksi hâlde replikatör anlamsızdır.
    shares: shares && shares.length >= 2 ? shares : defaults.shares,
    duration: numberIn(value.duration, 10, 200, defaults.duration),
    rounds: numberIn(value.rounds, 1, 2000, defaults.rounds),
    noise: numberIn(value.noise, 0, 0.5, defaults.noise),
  }
}

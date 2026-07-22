import { p as payoffPair } from '@/engine/core/payoff'
import type { NormalFormGame, PayoffPair } from '@/engine/core/types'
import {
  ACTION_TYPES,
  CONDITION_TYPES,
  type ActionType,
  type Condition,
  type ConditionType,
  type RuleStrategy,
} from '@/engine/rules/types'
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

/**
 * Kaynak tuketimi sinirlari.
 *
 * Paylasilan bir baglanti dusmanca hazirlanmis olabilir; buradaki tavanlar
 * "hazirlanmis bir link sekmeyi kilitleyemesin" garantisini verir. Cozucunun
 * Pareto taramasi O((satir*sutun)^2) oldugu icin matris tavani ozellikle onemli.
 */
export const MAX_MATRIX_SIZE = 12
const MAX_LABEL_LENGTH = 60
const MAX_CUSTOM_STRATEGIES = 16
const MAX_RULES_PER_STRATEGY = 32
const MAX_EVOLUTION_SHARES = 16

/** Metin alanlarini tipe ve uzunluga zorlar; URL'den gelen dev metinler kirpilir. */
function boundedText(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0
    ? value.slice(0, MAX_LABEL_LENGTH)
    : fallback
}

/** Tekrarlari eler; tekrarli kimlik listesi es dusman eliyle esles(tir)me patlamasi yaratabilir. */
function unique(values: readonly string[]): string[] {
  return [...new Set(values)]
}

function toMatrix(value: unknown): PayoffPair[][] | null {
  if (!Array.isArray(value) || value.length < 2 || value.length > MAX_MATRIX_SIZE) return null

  const rows: PayoffPair[][] = []
  for (const row of value) {
    if (!Array.isArray(row) || row.length < 2 || row.length > MAX_MATRIX_SIZE) return null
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
    // Kimlik ve ad disaridan alinmaz: serbest bir nameKey, sozlukten rastgele
    // bir metni oyun adi olarak gosterebilirdi. Hazir oyun degilse oyun ozeldir.
    id: 'custom',
    nameKey: 'matrix.custom',
    rowMoves: rowMoves.map((label) => boundedText(label, '?')),
    colMoves: colMoves.map((label) => boundedText(label, '?')),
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

/**
 * Kosulu alan alan yeniden kurar.
 *
 * `as Condition` ile gecirmek yeterli degildi: bilinmeyen bir eylem yorumlayicidan
 * `undefined` hamle dondurup maç motorunu cokertiyor, kosul icindeki sayisal
 * alanlar ise hic dogrulanmiyordu. Artik tip beyaz listeden, sayilar araliktan
 * gecmeden kosul kabul edilmez.
 */
function sanitizeCondition(value: unknown): Condition | null {
  if (!isRecord(value) || typeof value.type !== 'string') return null
  if (!(CONDITION_TYPES as readonly string[]).includes(value.type)) return null
  const kind = value.type as ConditionType

  switch (kind) {
    case 'opponentLastMove':
    case 'myLastMove':
      return { type: kind, move: value.move === 1 ? 1 : 0 }
    case 'opponentDefectedInLast':
    case 'opponentDefectedAllLast':
      return { type: kind, n: Math.round(numberIn(value.n, 1, 200, 1)) }
    case 'opponentDefectRateAtLeast':
      return { type: kind, rate: numberIn(value.rate, 0, 1, 0.5) }
    case 'roundAtLeast':
      return { type: kind, round: Math.round(numberIn(value.round, 1, 100000, 1)) }
    case 'randomChance':
      return { type: kind, probability: numberIn(value.probability, 0, 1, 0.5) }
    default:
      return { type: kind }
  }
}

/** Kural tabanlı stratejiler serbest biçimli; yalnızca güvenli iskeleti kabul ediyoruz. */
function toCustomStrategies(value: unknown): RuleStrategy[] {
  if (!Array.isArray(value)) return []

  return value.slice(0, MAX_CUSTOM_STRATEGIES).flatMap((entry, index): RuleStrategy[] => {
    if (!isRecord(entry)) return []
    const rules = Array.isArray(entry.rules) ? entry.rules.slice(0, MAX_RULES_PER_STRATEGY) : []
    const safeRules = rules.flatMap((rule, ruleIndex) => {
      if (!isRecord(rule) || typeof rule.action !== 'string') return []
      if (!(ACTION_TYPES as readonly string[]).includes(rule.action)) return []
      const condition = sanitizeCondition(rule.condition)
      if (!condition) return []
      return [
        {
          id: boundedText(rule.id, `shared-${index}-${ruleIndex}`),
          condition,
          action: rule.action as ActionType,
        },
      ]
    })

    return [
      {
        id: boundedText(entry.id, `shared-${index}`),
        name: boundedText(entry.name, `Shared ${index + 1}`),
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
    selectedIds: unique(stringsFrom(value.selectedIds, STRATEGY_IDS) ?? defaults.selectedIds),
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
    strategyIds: unique(stringsFrom(value.strategyIds, STRATEGY_IDS) ?? defaults.strategyIds),
    // Paylar en az iki strateji içermeli; aksi hâlde replikatör anlamsızdır.
    shares:
      shares && shares.length >= 2 && shares.length <= MAX_EVOLUTION_SHARES
        ? shares
        : defaults.shares,
    duration: numberIn(value.duration, 10, 200, defaults.duration),
    rounds: numberIn(value.rounds, 1, 2000, defaults.rounds),
    noise: numberIn(value.noise, 0, 0.5, defaults.noise),
  }
}

import { create } from 'zustand'
import { COOPERATE, DEFECT, type BinaryMove } from '@/engine/core/types'
import { newRuleId } from '@/engine/rules/interpreter'
import type { ActionType, Condition, Rule, RuleStrategy } from '@/engine/rules/types'
import { strategyLibrary } from '@/engine/strategies/library'
import type { TournamentResult } from '@/engine/tournament/tournament'

export type RunStatus =
  | { readonly kind: 'idle' }
  | { readonly kind: 'running'; readonly completed: number; readonly total: number }
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'error'; readonly message: string }

interface TournamentState {
  selectedIds: string[]
  customStrategies: RuleStrategy[]
  rounds: number
  repetitions: number
  noise: number
  seed: number
  includeSelfPlay: boolean

  status: RunStatus
  result: TournamentResult | null

  toggleStrategy: (id: string) => void
  selectAll: () => void
  clearAll: () => void
  setParam: <K extends 'rounds' | 'repetitions' | 'noise' | 'seed'>(
    key: K,
    value: number,
  ) => void
  setIncludeSelfPlay: (value: boolean) => void

  addCustomStrategy: () => void
  removeCustomStrategy: (id: string) => void
  renameCustomStrategy: (id: string, name: string) => void
  setFallback: (id: string, move: BinaryMove) => void
  addRule: (strategyId: string) => void
  removeRule: (strategyId: string, ruleId: string) => void
  updateRule: (strategyId: string, ruleId: string, patch: Partial<Omit<Rule, 'id'>>) => void
  moveRule: (strategyId: string, ruleId: string, direction: -1 | 1) => void

  setStatus: (status: RunStatus) => void
  setResult: (result: TournamentResult | null) => void
}

/** Yeni bir kuralın makul varsayılanı: "rakibin son hamlesi ihanetse → ihanet et". */
function defaultRule(): Rule {
  return {
    id: newRuleId(),
    condition: { type: 'opponentLastMove', move: DEFECT },
    action: 'defect',
  }
}

let customCounter = 0

export const useTournamentStore = create<TournamentState>()((set) => ({
  // Varsayılan seçim klasik Axelrod çekirdeği — kullanıcı hemen çalıştırabilsin.
  selectedIds: ['titForTat', 'alwaysCooperate', 'alwaysDefect', 'grudger', 'pavlov'],
  customStrategies: [],
  rounds: 200,
  repetitions: 5,
  noise: 0,
  seed: 42,
  includeSelfPlay: true,

  status: { kind: 'idle' },
  result: null,

  toggleStrategy: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((current) => current !== id)
        : [...state.selectedIds, id],
    })),

  selectAll: () => set({ selectedIds: strategyLibrary.map((s) => s.id) }),
  clearAll: () => set({ selectedIds: [] }),

  setParam: (key, value) => set({ [key]: value } as Pick<TournamentState, typeof key>),
  setIncludeSelfPlay: (includeSelfPlay) => set({ includeSelfPlay }),

  addCustomStrategy: () =>
    set((state) => {
      customCounter += 1
      return {
        customStrategies: [
          ...state.customStrategies,
          {
            id: `custom-${customCounter}`,
            name: `Strateji ${customCounter}`,
            rules: [defaultRule()],
            fallback: COOPERATE,
          },
        ],
      }
    }),

  removeCustomStrategy: (id) =>
    set((state) => ({
      customStrategies: state.customStrategies.filter((strategy) => strategy.id !== id),
    })),

  renameCustomStrategy: (id, name) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) =>
        strategy.id === id ? { ...strategy, name } : strategy,
      ),
    })),

  setFallback: (id, fallback) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) =>
        strategy.id === id ? { ...strategy, fallback } : strategy,
      ),
    })),

  addRule: (strategyId) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) =>
        strategy.id === strategyId
          ? { ...strategy, rules: [...strategy.rules, defaultRule()] }
          : strategy,
      ),
    })),

  removeRule: (strategyId, ruleId) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) =>
        strategy.id === strategyId
          ? { ...strategy, rules: strategy.rules.filter((rule) => rule.id !== ruleId) }
          : strategy,
      ),
    })),

  updateRule: (strategyId, ruleId, patch) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) =>
        strategy.id === strategyId
          ? {
              ...strategy,
              rules: strategy.rules.map((rule) =>
                rule.id === ruleId ? { ...rule, ...patch } : rule,
              ),
            }
          : strategy,
      ),
    })),

  moveRule: (strategyId, ruleId, direction) =>
    set((state) => ({
      customStrategies: state.customStrategies.map((strategy) => {
        if (strategy.id !== strategyId) return strategy
        const index = strategy.rules.findIndex((rule) => rule.id === ruleId)
        const target = index + direction
        if (index < 0 || target < 0 || target >= strategy.rules.length) return strategy

        const rules = [...strategy.rules]
        ;[rules[index], rules[target]] = [rules[target]!, rules[index]!]
        return { ...strategy, rules }
      }),
    })),

  setStatus: (status) => set({ status }),
  setResult: (result) => set({ result }),
}))

/** Koşul tipine göre varsayılan parametreli koşul üretir (tip değiştirilince kullanılır). */
export function defaultCondition(type: Condition['type']): Condition {
  switch (type) {
    case 'opponentLastMove':
    case 'myLastMove':
      return { type, move: DEFECT }
    case 'opponentDefectedInLast':
    case 'opponentDefectedAllLast':
      return { type, n: 2 }
    case 'opponentDefectRateAtLeast':
      return { type, rate: 0.5 }
    case 'roundAtLeast':
      return { type, round: 10 }
    case 'randomChance':
      return { type, probability: 0.1 }
    default:
      return { type }
  }
}

export const ACTION_TYPES: readonly ActionType[] = [
  'cooperate',
  'defect',
  'copyOpponentLast',
  'repeatMyLast',
  'oppositeOfMyLast',
]

export const CONDITION_TYPES: readonly Condition['type'][] = [
  'always',
  'firstRound',
  'opponentLastMove',
  'myLastMove',
  'opponentDefectedEver',
  'opponentDefectedInLast',
  'opponentDefectedAllLast',
  'opponentDefectRateAtLeast',
  'roundAtLeast',
  'randomChance',
]

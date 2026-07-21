import { COOPERATE, DEFECT, type BinaryMove } from '@/engine/core/types'
import type { Condition, Rule, RuleStrategy } from '@/engine/rules/types'
import { useI18n } from '@/i18n'
import {
  ACTION_TYPES,
  CONDITION_TYPES,
  defaultCondition,
  useTournamentStore,
} from '@/state/tournamentStore'

const selectClass =
  'rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950'
const numberClass =
  'w-16 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950'
const iconButtonClass =
  'rounded-md px-1.5 py-1 text-sm transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700'

function MoveSelect({
  value,
  onChange,
}: {
  value: BinaryMove
  onChange: (move: BinaryMove) => void
}) {
  const { t } = useI18n()
  return (
    <select
      className={selectClass}
      value={value}
      onChange={(event) => onChange(Number(event.target.value) as BinaryMove)}
    >
      <option value={COOPERATE}>{t.moves.cooperate}</option>
      <option value={DEFECT}>{t.moves.defect}</option>
    </select>
  )
}

/**
 * Koşulun kendi parametreleri.
 *
 * Koşul tipleri farklı alanlar taşıdığı için (bazısı sayı, bazısı hamle, bazısı
 * hiçbir şey) düzenleyici koşula göre şekil değiştirir.
 */
function ConditionParams({
  condition,
  onChange,
}: {
  condition: Condition
  onChange: (condition: Condition) => void
}) {
  switch (condition.type) {
    case 'opponentLastMove':
    case 'myLastMove':
      return (
        <MoveSelect
          value={condition.move}
          onChange={(move) => onChange({ type: condition.type, move })}
        />
      )

    case 'opponentDefectedInLast':
    case 'opponentDefectedAllLast':
      return (
        <input
          type="number"
          min={1}
          max={50}
          className={numberClass}
          value={condition.n}
          onChange={(event) =>
            onChange({ type: condition.type, n: Math.max(1, Number(event.target.value) || 1) })
          }
        />
      )

    case 'opponentDefectRateAtLeast':
      return (
        <input
          type="number"
          min={0}
          max={1}
          step={0.05}
          className={numberClass}
          value={condition.rate}
          onChange={(event) => onChange({ type: condition.type, rate: clamp01(event.target.value) })}
        />
      )

    case 'roundAtLeast':
      return (
        <input
          type="number"
          min={1}
          className={numberClass}
          value={condition.round}
          onChange={(event) =>
            onChange({ type: condition.type, round: Math.max(1, Number(event.target.value) || 1) })
          }
        />
      )

    case 'randomChance':
      return (
        <input
          type="number"
          min={0}
          max={1}
          step={0.05}
          className={numberClass}
          value={condition.probability}
          onChange={(event) =>
            onChange({ type: condition.type, probability: clamp01(event.target.value) })
          }
        />
      )

    default:
      return null
  }
}

function RuleRow({
  strategyId,
  rule,
  index,
  ruleCount,
}: {
  strategyId: string
  rule: Rule
  index: number
  ruleCount: number
}) {
  const { t } = useI18n()
  const updateRule = useTournamentStore((s) => s.updateRule)
  const removeRule = useTournamentStore((s) => s.removeRule)
  const moveRule = useTournamentStore((s) => s.moveRule)

  return (
    <li className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1.5 dark:bg-slate-800/60">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{index + 1}.</span>
      <span className="text-sm text-slate-500 dark:text-slate-400">{t.rules.ifLabel}</span>

      <select
        className={selectClass}
        value={rule.condition.type}
        onChange={(event) =>
          // Tip değişince eski parametreler geçersiz kalır; varsayılanlarla sıfırlıyoruz.
          updateRule(strategyId, rule.id, {
            condition: defaultCondition(event.target.value as Condition['type']),
          })
        }
      >
        {CONDITION_TYPES.map((type) => (
          <option key={type} value={type}>
            {conditionLabel(t, type)}
          </option>
        ))}
      </select>

      <ConditionParams
        condition={rule.condition}
        onChange={(condition) => updateRule(strategyId, rule.id, { condition })}
      />

      <span className="text-sm text-slate-500 dark:text-slate-400">{t.rules.thenLabel}</span>

      <select
        className={selectClass}
        value={rule.action}
        onChange={(event) =>
          updateRule(strategyId, rule.id, { action: event.target.value as Rule['action'] })
        }
      >
        {ACTION_TYPES.map((action) => (
          <option key={action} value={action}>
            {t.rules.actions[action]}
          </option>
        ))}
      </select>

      <span className="ms-auto flex items-center gap-0.5">
        <button
          type="button"
          className={iconButtonClass}
          aria-label={t.rules.moveUp}
          disabled={index === 0}
          onClick={() => moveRule(strategyId, rule.id, -1)}
        >
          ↑
        </button>
        <button
          type="button"
          className={iconButtonClass}
          aria-label={t.rules.moveDown}
          disabled={index === ruleCount - 1}
          onClick={() => moveRule(strategyId, rule.id, 1)}
        >
          ↓
        </button>
        <button
          type="button"
          className={iconButtonClass}
          aria-label={t.rules.removeRule}
          onClick={() => removeRule(strategyId, rule.id)}
        >
          ✕
        </button>
      </span>
    </li>
  )
}

function StrategyCard({ strategy }: { strategy: RuleStrategy }) {
  const { t } = useI18n()
  const rename = useTournamentStore((s) => s.renameCustomStrategy)
  const remove = useTournamentStore((s) => s.removeCustomStrategy)
  const addRule = useTournamentStore((s) => s.addRule)
  const setFallback = useTournamentStore((s) => s.setFallback)

  return (
    <div className="space-y-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={strategy.name}
          placeholder={t.rules.namePlaceholder}
          onChange={(event) => rename(strategy.id, event.target.value)}
          className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          className={iconButtonClass}
          aria-label={t.rules.remove}
          onClick={() => remove(strategy.id)}
        >
          🗑
        </button>
      </div>

      <ul className="space-y-1.5">
        {strategy.rules.map((rule, index) => (
          <RuleRow
            key={rule.id}
            strategyId={strategy.id}
            rule={rule}
            index={index}
            ruleCount={strategy.rules.length}
          />
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => addRule(strategy.id)}
          className="rounded-md border border-slate-300 px-2 py-1 text-sm font-medium transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          + {t.rules.addRule}
        </button>

        <label className="ms-auto flex items-center gap-1.5 text-sm">
          <span className="text-slate-500 dark:text-slate-400">{t.rules.otherwise}</span>
          <MoveSelect
            value={strategy.fallback}
            onChange={(move) => setFallback(strategy.id, move)}
          />
        </label>
      </div>
    </div>
  )
}

export function RuleEditor() {
  const { t } = useI18n()
  const customStrategies = useTournamentStore((s) => s.customStrategies)
  const addCustomStrategy = useTournamentStore((s) => s.addCustomStrategy)

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{t.rules.title}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.rules.intro}</p>
        </div>
        <button
          type="button"
          onClick={addCustomStrategy}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          + {t.rules.add}
        </button>
      </div>

      {customStrategies.length === 0 ? (
        <p className="rounded-xl bg-slate-100 px-4 py-6 text-center text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          {t.rules.empty}
        </p>
      ) : (
        <div className="space-y-3">
          {customStrategies.map((strategy) => (
            <StrategyCard key={strategy.id} strategy={strategy} />
          ))}
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.rules.ruleOrderHint}</p>
        </div>
      )}
    </section>
  )
}

/** Koşul etiketleri yer tutucu içerir ({n}, {move}…); listede sade görünmeleri için temizlenir. */
function conditionLabel(t: ReturnType<typeof useI18n>['t'], type: Condition['type']): string {
  return t.rules.conditions[type].replace(/\s*\{[^}]+\}\s*/g, ' ').trim()
}

function clamp01(raw: string): number {
  const value = Number(raw)
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

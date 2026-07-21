import { COOPERATE, DEFECT, type BinaryMove } from '@/engine/core/types'
import type { Condition, Rule, RuleStrategy } from '@/engine/rules/types'
import { useI18n } from '@/i18n'
import {
  ACTION_TYPES,
  CONDITION_TYPES,
  defaultCondition,
  useTournamentStore,
} from '@/state/tournamentStore'
import { AddIcon, DeleteIcon, MoveDownIcon, MoveUpIcon, NewIcon, RulesIcon } from '@/ui/components/icons'
import { Button, Card, IconButton, SectionTitle } from '@/ui/components/primitives'
import { cx, inputClass, selectClass } from '@/ui/components/styles'

const smallSelect = cx(selectClass, 'py-1 text-sm')
const smallNumber = cx(inputClass, 'w-16 py-1 text-sm tabular-nums')

function MoveSelect({
  value,
  onChange,
  label,
}: {
  value: BinaryMove
  onChange: (move: BinaryMove) => void
  label: string
}) {
  const { t } = useI18n()
  return (
    <select
      aria-label={label}
      className={smallSelect}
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
  const { t } = useI18n()
  const label = t.rules.ifLabel

  switch (condition.type) {
    case 'opponentLastMove':
    case 'myLastMove':
      return (
        <MoveSelect
          label={label}
          value={condition.move}
          onChange={(move) => onChange({ type: condition.type, move })}
        />
      )

    case 'opponentDefectedInLast':
    case 'opponentDefectedAllLast':
      return (
        <input
          type="number"
          aria-label={label}
          min={1}
          max={50}
          className={smallNumber}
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
          aria-label={label}
          min={0}
          max={1}
          step={0.05}
          className={smallNumber}
          value={condition.rate}
          onChange={(event) => onChange({ type: condition.type, rate: clamp01(event.target.value) })}
        />
      )

    case 'roundAtLeast':
      return (
        <input
          type="number"
          aria-label={label}
          min={1}
          className={smallNumber}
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
          aria-label={label}
          min={0}
          max={1}
          step={0.05}
          className={smallNumber}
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
    <li className="rounded-xl bg-slate-50 p-2 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
      <div className="flex items-start gap-2">
        <span className="mt-1.5 w-4 shrink-0 text-xs font-semibold text-slate-400 tabular-nums">
          {index + 1}
        </span>

        {/* Dar ekranda koşul ve eylem alt alta iner; geniş ekranda tek satır. */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.rules.ifLabel}</span>
            <select
              aria-label={t.rules.ifLabel}
              className={cx(smallSelect, 'min-w-0 flex-1')}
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
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.rules.thenLabel}</span>
            <select
              aria-label={t.rules.thenLabel}
              className={cx(smallSelect, 'min-w-0 flex-1')}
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
          </div>
        </div>

        <div className="flex shrink-0 flex-col">
          <IconButton
            label={t.rules.moveUp}
            disabled={index === 0}
            onClick={() => moveRule(strategyId, rule.id, -1)}
            className="size-7"
          >
            <MoveUpIcon className="size-4" />
          </IconButton>
          <IconButton
            label={t.rules.moveDown}
            disabled={index === ruleCount - 1}
            onClick={() => moveRule(strategyId, rule.id, 1)}
            className="size-7"
          >
            <MoveDownIcon className="size-4" />
          </IconButton>
          <IconButton
            label={t.rules.removeRule}
            variant="danger"
            onClick={() => removeRule(strategyId, rule.id)}
            className="size-7"
          >
            <DeleteIcon className="size-3.5" />
          </IconButton>
        </div>
      </div>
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
    <Card className="space-y-2.5" padded={false}>
      <div className="flex items-center gap-2 border-b border-slate-200 p-2.5 dark:border-slate-800">
        <input
          type="text"
          aria-label={t.rules.namePlaceholder}
          value={strategy.name}
          placeholder={t.rules.namePlaceholder}
          onChange={(event) => rename(strategy.id, event.target.value)}
          className={cx(inputClass, 'min-w-0 flex-1 font-semibold')}
        />
        <IconButton label={t.rules.remove} variant="danger" onClick={() => remove(strategy.id)}>
          <DeleteIcon className="size-4" />
        </IconButton>
      </div>

      <ul className="space-y-1.5 px-2.5">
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

      <div className="flex flex-wrap items-center gap-2 p-2.5 pt-0">
        <Button onClick={() => addRule(strategy.id)}>
          <AddIcon className="size-4" />
          {t.rules.addRule}
        </Button>

        <span className="ms-auto flex items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400">{t.rules.otherwise}</span>
          <MoveSelect
            label={t.rules.otherwise}
            value={strategy.fallback}
            onChange={(move) => setFallback(strategy.id, move)}
          />
        </span>
      </div>
    </Card>
  )
}

export function RuleEditor() {
  const { t } = useI18n()
  const customStrategies = useTournamentStore((s) => s.customStrategies)
  const addCustomStrategy = useTournamentStore((s) => s.addCustomStrategy)

  return (
    <section>
      <SectionTitle
        icon={<RulesIcon className="size-4.5 text-slate-400" />}
        action={
          <Button onClick={addCustomStrategy}>
            <NewIcon className="size-4" />
            {t.rules.add}
          </Button>
        }
      >
        {t.rules.title}
      </SectionTitle>

      {customStrategies.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {t.rules.intro}
        </p>
      ) : (
        <div className="space-y-2.5">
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

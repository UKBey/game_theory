import { compileRuleStrategy } from '@/engine/rules/interpreter'
import { findStrategy } from '@/engine/strategies/library'
import { runTournament } from '@/engine/tournament/tournament'
import type { TournamentRequest, TournamentResponse } from './tournamentMessages'

/**
 * Turnuvayı ayrı bir thread'de koşturur.
 *
 * Turnuva birkaç saniye sürebilir; ana thread'de koşsaydı bu süre boyunca
 * arayüz tamamen donardı (düğmeler tıklanmaz, ilerleme çubuğu bile çizilmez).
 * `engine/` React'tan bağımsız saf TS olduğu için buraya olduğu gibi taşınabiliyor.
 */

/** İlerleme mesajlarını seyrelt: her maç için mesaj atmak worker'ı mesaj kuyruğuna boğar. */
const PROGRESS_STEPS = 100

self.onmessage = (event: MessageEvent<TournamentRequest>) => {
  const request = event.data
  if (request.type !== 'run') return

  const post = (message: TournamentResponse) => self.postMessage(message)

  try {
    const strategies = [
      ...request.builtInIds.map((id) => {
        const strategy = findStrategy(id)
        if (!strategy) throw new Error(`Bilinmeyen strateji: ${id}`)
        return strategy
      }),
      ...request.customStrategies.map(compileRuleStrategy),
    ]

    if (strategies.length < 2) {
      throw new Error('Turnuva için en az iki strateji gerekir')
    }

    let lastReported = -1
    const result = runTournament(strategies, request.options, (completed, total) => {
      const step = Math.floor((completed / total) * PROGRESS_STEPS)
      if (step !== lastReported) {
        lastReported = step
        post({ type: 'progress', completed, total })
      }
    })

    post({ type: 'done', result })
  } catch (error) {
    post({ type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
}

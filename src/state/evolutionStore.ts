import { create } from 'zustand'
import { evolutionaryGames } from '@/engine/evolution/games'

export type PopulationSource = 'game' | 'ecology'

interface EvolutionState {
  source: PopulationSource
  gameId: string
  /** Ekoloji modunda kullanılacak turnuva stratejileri. */
  strategyIds: string[]
  /** Başlangıç payları; normalize edilmeden tutulur, motor normalize eder. */
  shares: number[]
  duration: number
  /** Ekoloji matrisi kurulurken oynanacak maç uzunluğu. */
  rounds: number
  noise: number

  setSource: (source: PopulationSource) => void
  setGame: (gameId: string) => void
  toggleStrategy: (id: string) => void
  setShare: (index: number, value: number) => void
  setShares: (shares: number[]) => void
  equalise: (count: number) => void
  setDuration: (duration: number) => void
  setRounds: (rounds: number) => void
  setNoise: (noise: number) => void
}

export const useEvolutionStore = create<EvolutionState>()((set) => ({
  // Şahin-Güvercin varsayılan: karma ESS'i tek bakışta gösteren en temiz örnek.
  source: 'game',
  gameId: evolutionaryGames[0]!.id,
  strategyIds: ['titForTat', 'alwaysCooperate', 'alwaysDefect', 'grudger'],
  shares: [0.2, 0.8],
  duration: 60,
  rounds: 200,
  noise: 0,

  setSource: (source) => set({ source }),
  setGame: (gameId) => set({ gameId }),

  toggleStrategy: (id) =>
    set((state) => ({
      strategyIds: state.strategyIds.includes(id)
        ? state.strategyIds.filter((current) => current !== id)
        : [...state.strategyIds, id],
    })),

  setShare: (index, value) =>
    set((state) => ({
      shares: state.shares.map((share, i) => (i === index ? value : share)),
    })),

  setShares: (shares) => set({ shares }),
  equalise: (count) => set({ shares: Array.from({ length: count }, () => 1 / count) }),

  setDuration: (duration) => set({ duration }),
  setRounds: (rounds) => set({ rounds }),
  setNoise: (noise) => set({ noise }),
}))

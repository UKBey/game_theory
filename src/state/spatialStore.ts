import { create } from 'zustand'
import type {
  InitialPattern,
  Neighborhood,
  SpatialConfig,
  UpdateRule,
} from '@/engine/spatial/types'

/** İşbirliği oranının nesil nesil kaydı — grafik bunu çizer. */
export interface HistoryPoint {
  readonly generation: number
  readonly cooperation: number
}

/**
 * Grafik için tutulan en fazla nokta sayısı.
 *
 * Simülasyon sınırsız çalışabildiği için geçmiş sınırsız büyürdü; eski noktalar
 * düşürülüyor. Kullanıcıyı ilgilendiren zaten son dönemdeki eğilim.
 */
const MAX_HISTORY = 300

interface SpatialState extends SpatialConfig {
  running: boolean
  fps: number
  generation: number
  cooperation: number
  history: HistoryPoint[]

  setSize: (size: number) => void
  setTemptation: (temptation: number) => void
  setNeighborhood: (neighborhood: Neighborhood) => void
  setUpdateRule: (updateRule: UpdateRule) => void
  setInitialPattern: (initialPattern: InitialPattern) => void
  setCooperatorRatio: (ratio: number) => void
  setSeed: (seed: number) => void
  setFps: (fps: number) => void
  setRunning: (running: boolean) => void

  recordFrame: (generation: number, cooperation: number) => void
  clearHistory: () => void
}

export const useSpatialStore = create<SpatialState>()((set) => ({
  // Varsayılanlar Nowak & May'in ünlü şeklini doğrudan üretsin diye seçildi:
  // tek ihanetçi + b = 1,6 + 8 komşu → simetrik fraktal.
  size: 100,
  neighborhood: 'moore',
  updateRule: 'imitateBest',
  temptation: 1.6,
  initialPattern: 'singleDefector',
  cooperatorRatio: 0.9,
  seed: 42,

  running: false,
  fps: 10,
  generation: 0,
  cooperation: 1,
  history: [],

  setSize: (size) => set({ size }),
  setTemptation: (temptation) => set({ temptation }),
  setNeighborhood: (neighborhood) => set({ neighborhood }),
  setUpdateRule: (updateRule) => set({ updateRule }),
  setInitialPattern: (initialPattern) => set({ initialPattern }),
  setCooperatorRatio: (cooperatorRatio) => set({ cooperatorRatio }),
  setSeed: (seed) => set({ seed }),
  setFps: (fps) => set({ fps }),
  setRunning: (running) => set({ running }),

  recordFrame: (generation, cooperation) =>
    set((state) => {
      // Başa dönüldüğünde geçmiş de sıfırlanmalı, yoksa grafik geriye zıplar.
      const history =
        generation === 0
          ? []
          : state.history.slice(state.history.length >= MAX_HISTORY ? 1 : 0)

      return {
        generation,
        cooperation,
        history: [...history, { generation, cooperation }],
      }
    }),

  clearHistory: () => set({ history: [], generation: 0 }),
}))

/** Store'dan simülasyon yapılandırmasını süzer (UI durumu worker'a gitmesin). */
export function selectConfig(state: SpatialState): SpatialConfig {
  return {
    size: state.size,
    neighborhood: state.neighborhood,
    updateRule: state.updateRule,
    temptation: state.temptation,
    initialPattern: state.initialPattern,
    cooperatorRatio: state.cooperatorRatio,
    seed: state.seed,
  }
}

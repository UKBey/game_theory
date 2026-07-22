/**
 * Replikatör dinamiği.
 *
 * Tek tek oyuncular yerine bir *popülasyon* düşünülür: her stratejinin bir payı
 * vardır ve payı, ortalamadan iyi getiri sağladığı ölçüde büyür:
 *
 *     dxᵢ/dt = xᵢ · (fᵢ − φ)
 *
 * `fᵢ` i. stratejinin beklenen getirisi, `φ` popülasyon ortalamasıdır. Formülün
 * anlamı sezgisel: ortalamanın üstünde kazanan çoğalır, altında kalan erir.
 *
 * Dikkat: `xᵢ = 0` ise türev de sıfırdır. Yani replikatör dinamiği yeni strateji
 * *yaratmaz* — sıfırdan başlayan bir strateji sonsuza dek sıfır kalır.
 */

export interface ReplicatorOptions {
  /** Simetrik ödeme matrisi: `payoff[i][j]`, i'nin j'ye karşı getirisi. */
  readonly payoff: readonly (readonly number[])[]
  /** Başlangıç payları; toplamı 1 olacak şekilde normalize edilir. */
  readonly initial: readonly number[]
  /** Toplam simülasyon süresi (soyut zaman birimi). */
  readonly duration: number
  /** Kaydedilecek adım sayısı. */
  readonly steps: number
}

export interface Trajectory {
  readonly times: readonly number[]
  /** `shares[t][i]` — t. anda i. stratejinin payı. */
  readonly shares: readonly (readonly number[])[]
}

/** Her stratejinin mevcut popülasyona karşı beklenen getirisi. */
export function fitness(
  payoff: readonly (readonly number[])[],
  shares: readonly number[],
): number[] {
  return payoff.map((row) => row.reduce((sum, value, j) => sum + value * shares[j]!, 0))
}

/** Popülasyon ortalaması getiri. */
export function averageFitness(fitnesses: readonly number[], shares: readonly number[]): number {
  return fitnesses.reduce((sum, value, i) => sum + value * shares[i]!, 0)
}

/** Payların toplamını 1'e sabitler; sıfır toplamda eşit dağıtır. */
export function normalize(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0)
  if (total <= 0) return values.map(() => 1 / values.length)
  return values.map((value) => Math.max(0, value) / total)
}

function derivative(
  payoff: readonly (readonly number[])[],
  shares: readonly number[],
): number[] {
  const fitnesses = fitness(payoff, shares)
  const average = averageFitness(fitnesses, shares)
  return shares.map((share, i) => share * (fitnesses[i]! - average))
}

const addScaled = (base: readonly number[], delta: readonly number[], factor: number) =>
  base.map((value, i) => value + delta[i]! * factor)

/**
 * Yörüngeyi hesaplar.
 *
 * Entegrasyon dördüncü mertebe Runge–Kutta ile yapılıyor. Basit Euler adımı
 * daha kısa olurdu ama Taş-Kağıt-Makas gibi çevrimsel oyunlarda yörüngeyi
 * dışarı savurur — sabit kalması gereken bir çevrim büyüyerek simpleksin
 * kenarına çarpar ve sonuç tamamen yanlış görünür.
 */
export function runReplicator(options: ReplicatorOptions): Trajectory {
  const { payoff, duration, steps } = options
  const dt = duration / steps

  let shares = normalize(options.initial)
  const times: number[] = [0]
  const history: number[][] = [shares]

  for (let step = 1; step <= steps; step++) {
    const k1 = derivative(payoff, shares)
    const k2 = derivative(payoff, addScaled(shares, k1, dt / 2))
    const k3 = derivative(payoff, addScaled(shares, k2, dt / 2))
    const k4 = derivative(payoff, addScaled(shares, k3, dt))

    const next = shares.map(
      (value, i) => value + (dt / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!),
    )

    // Sayısal kayma birikmesin: her adımda simplekse geri yansıtılır.
    shares = normalize(next)
    times.push(step * dt)
    history.push(shares)
  }

  return { times, shares: history }
}

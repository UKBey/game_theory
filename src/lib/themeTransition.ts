/**
 * Tema değişiminde dairesel açılma efekti.
 *
 * View Transitions API sayfanın eski ve yeni hâlinin anlık görüntüsünü üst üste
 * koyar; biz de yeni hâli, düğmenin bulunduğu noktadan büyüyen bir daireyle
 * açığa çıkarıyoruz. Böylece tema "yayılarak" değişiyor.
 *
 * API desteklenmiyorsa ya da kullanıcı hareket azaltma istiyorsa tema doğrudan
 * değişir — efekt bir süs, işlevin ön koşulu değil.
 */

/** Animasyonun süresi; geçişin fark edilmesine yetecek kadar, oyalamayacak kadar kısa. */
const DURATION = 450

export interface TransitionOrigin {
  readonly x: number
  readonly y: number
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Dairenin, tıklama noktasından ekranın en uzak köşesine ulaşması için gereken yarıçap. */
function coveringRadius({ x, y }: TransitionOrigin): number {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
}

export function runThemeTransition(origin: TransitionOrigin, apply: () => void): void {
  // Tip tanımlarında zorunlu görünse de API her tarayıcıda yok; `?.` gerçek
  // durumu yansıtıyor.
  const start = document.startViewTransition?.bind(document)

  if (!start || prefersReducedMotion()) {
    apply()
    return
  }

  const transition = start(apply)
  const radius = coveringRadius(origin)

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        {
          duration: DURATION,
          easing: 'ease-in-out',
          // Yalnızca yeni hâli kırpıyoruz; eskisi altında sabit duruyor.
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    // Geçiş yarıda kesilirse (ör. arka arkaya tıklama) reddedilir; tema zaten
    // değişmiş olur, yapacak bir şey yok.
    .catch(() => {})
}

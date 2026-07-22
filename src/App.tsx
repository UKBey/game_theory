import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { I18nProvider } from '@/i18n'
import { Layout } from '@/ui/shared/Layout'
import { HomePage } from '@/ui/modules/HomePage'
import { ModulePlaceholder } from '@/ui/modules/ModulePlaceholder'
import { NotFoundPage } from '@/ui/modules/NotFoundPage'
import { MODULES } from '@/ui/modules/registry'

/**
 * Modüller tembel yüklenir.
 *
 * Grafik kütüphanesi (Recharts) tek başına paketin yarısından fazlasını
 * kaplıyordu; bölmeden önce ana sayfayı açan kullanıcı da onu indiriyordu.
 * Artık her modülün kodu yalnızca o sayfaya girilince iniyor.
 */
const MatrixModule = lazy(() =>
  import('@/ui/modules/matrix/MatrixModule').then((m) => ({ default: m.MatrixModule })),
)
const TournamentModule = lazy(() =>
  import('@/ui/modules/tournament/TournamentModule').then((m) => ({ default: m.TournamentModule })),
)
const SpatialModule = lazy(() =>
  import('@/ui/modules/spatial/SpatialModule').then((m) => ({ default: m.SpatialModule })),
)

/** Hayata geçmiş modüller; kalanlar placeholder gösterir. */
const IMPLEMENTED: Partial<Record<(typeof MODULES)[number]['key'], ReactNode>> = {
  matrix: <MatrixModule />,
  ipd: <TournamentModule />,
  spatial: <SpatialModule />,
}

/** Modül kodu inerken görünen ara durum — boş ekran yerine iskelet. */
function ModuleFallback() {
  return (
    <div className="space-y-4 py-8" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            {MODULES.map((module) => (
              <Route
                key={module.path}
                path={module.path}
                element={
                  <Suspense fallback={<ModuleFallback />}>
                    {IMPLEMENTED[module.key] ?? <ModulePlaceholder module={module} />}
                  </Suspense>
                }
              />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  )
}

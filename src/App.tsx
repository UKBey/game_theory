import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { I18nProvider } from '@/i18n'
import { Layout } from '@/ui/shared/Layout'
import { HomePage } from '@/ui/modules/HomePage'
import { ModulePlaceholder } from '@/ui/modules/ModulePlaceholder'
import { NotFoundPage } from '@/ui/modules/NotFoundPage'
import { MODULES } from '@/ui/modules/registry'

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
                element={<ModulePlaceholder module={module} />}
              />
            ))}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  )
}

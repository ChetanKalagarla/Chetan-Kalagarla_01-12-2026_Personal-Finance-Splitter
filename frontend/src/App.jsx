import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/common/ProtectedRoute'

const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Groups = lazy(() => import('./pages/Groups'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Settlements = lazy(() => import('./pages/Settlements'))
const Reports = lazy(() => import('./pages/Reports'))
const AIInsights = lazy(() => import('./pages/AIInsights'))
const Settings = lazy(() => import('./pages/Settings'))
const Help = lazy(() => import('./pages/Help'))

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4"
    >
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />

      <h2 className="text-lg font-semibold text-slate-800">
        Loading SplitMate AI
      </h2>

      <p className="text-sm text-slate-500">
        Preparing your workspace...
      </p>
    </div>
  )
}

function loadPage(Page) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  )
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h2 className="text-5xl font-bold text-indigo-600">404</h2>

      <h3 className="mt-4 text-xl font-bold text-slate-900">
        Page Not Found
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for does not exist.
      </p>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={loadPage(Login)} />
      <Route path="/register" element={loadPage(Register)} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={loadPage(Dashboard)} />
          <Route path="groups" element={loadPage(Groups)} />
          <Route path="expenses" element={loadPage(Expenses)} />
          <Route path="settlements" element={loadPage(Settlements)} />
          <Route path="reports" element={loadPage(Reports)} />
          <Route path="ai-insights" element={loadPage(AIInsights)} />
          <Route path="settings" element={loadPage(Settings)} />
          <Route path="help" element={loadPage(Help)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App

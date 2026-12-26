import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import { IncidentProvider } from './components/IncidentProvider.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import IncidentsPage from './pages/IncidentsPage.jsx'
import IncidentDetailsPage from './pages/IncidentDetailsPage.jsx'
import './App.css'

function NotFoundPage() {
  return (
    <section className="empty-page">
      <span className="eyebrow">NOT FOUND</span>
      <h2>This page doesn&apos;t exist</h2>
      <p>Use the navigation to return to your CloudOps workspace.</p>
    </section>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <IncidentProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="incidents" element={<IncidentsPage />} />
            <Route path="incidents/:id" element={<IncidentDetailsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </IncidentProvider>
    </BrowserRouter>
  )
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Contents from './pages/Contents.jsx'
import ContentDetail from './pages/ContentDetail.jsx'
import Analytics from './pages/Analytics.jsx'
import AbTests from './pages/AbTests.jsx'
import NewAbTest from './pages/NewAbTest.jsx'
import AbTestDetail from './pages/AbTestDetail.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="contents" element={<Contents />} />
          <Route path="contents/:id" element={<ContentDetail />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="abtests" element={<AbTests />} />
          <Route path="abtests/new" element={<NewAbTest />} />
          <Route path="abtests/:id" element={<AbTestDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

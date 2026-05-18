import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import MainLayout from './components/layout/MainLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Forbidden from './pages/Forbidden.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Matches from './pages/Matches.jsx'
import Media from './pages/Media.jsx'
import Members from './pages/Members.jsx'
import NotFound from './pages/NotFound.jsx'
import Profile from './pages/Profile.jsx'
import Register from './pages/Register.jsx'
import Rules from './pages/Rules.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#020617',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#f8fafc',
          },
          success: {
            iconTheme: {
              primary: '#a3e635',
              secondary: '#020617',
            },
          },
        }}
      />
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/members" element={<Members />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/media" element={<Media />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

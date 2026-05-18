import { Outlet } from 'react-router-dom'
import Footer from '../Footer.jsx'
import Navbar from '../Navbar.jsx'

export default function MainLayout() {
  return (
    <div className="relative overflow-x-clip bg-slate-950">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `linear-gradient(to right, rgb(148 163 184) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(148 163 184) 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none fixed -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]"
        aria-hidden
      />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8 lg:pb-12 lg:pt-28">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

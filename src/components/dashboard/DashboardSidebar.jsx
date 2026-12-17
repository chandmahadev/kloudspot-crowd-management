import { NavLink, useNavigate } from 'react-router-dom'
import crowdEntriesIcon from '../../assets/Layer 2.png'
import houseIcon from '../../assets/House.png'
import logoutIcon from '../../assets/logout-icon.png'
import menuIcon from '../../assets/menu-line-horizontal.svg'
import logoMark from '../../assets/Vector.png'
import { clearAuthToken } from '../../utils/authStorage'

function navClass({ isActive }) {
  return [
    'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors',
    isActive
      ? 'bg-[#4A5258] text-white before:absolute before:top-1/2 before:left-0 before:h-7 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-white'
      : 'text-white/65 hover:bg-white/5 hover:text-white',
  ].join(' ')
}

function DashboardSidebar({ open, onClose, onToggle, onLogout }) {
  const navigate = useNavigate()

  function handleLogout() {
    onLogout?.()
    clearAuthToken()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col overflow-hidden bg-[#2C3238] text-white transition-transform duration-200 lg:static lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full',
      ].join(' ')}
    >
      {/* Soft geometric accent matching Home.png sidebar base */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] opacity-[0.18]"
        style={{
          backgroundImage: `
            linear-gradient(115deg, transparent 40%, rgba(116,185,185,0.35) 41%, transparent 42%),
            linear-gradient(65deg, transparent 55%, rgba(116,185,185,0.25) 56%, transparent 57%),
            radial-gradient(ellipse at 20% 90%, rgba(116,185,185,0.35), transparent 55%)
          `,
        }}
      />

      <div className="relative flex items-center justify-between px-4 pt-5 pb-7">
        <div className="flex items-center gap-2.5">
          <img src={logoMark} alt="" className="h-7 w-auto object-contain" />
          <span className="text-[18px] font-medium tracking-wide lowercase">
            kloudspot
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="rounded p-1 text-white/80 hover:bg-white/10 lg:pointer-events-none"
          aria-label="Toggle menu"
        >
          <img src={menuIcon} alt="" className="h-5 w-5" />
        </button>
      </div>

      <nav className="relative flex flex-1 flex-col gap-1 px-3" onClick={onClose}>
        <NavLink to="/dashboard" end className={navClass}>
          <img src={houseIcon} alt="" className="h-5 w-5 object-contain" />
          Overview
        </NavLink>
        <NavLink to="/dashboard/crowd-entries" className={navClass}>
          <img
            src={crowdEntriesIcon}
            alt=""
            className="h-5 w-5 object-contain opacity-90"
          />
          Crowd Entries
        </NavLink>
      </nav>

      <div className="relative px-3 pb-6">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <img src={logoutIcon} alt="" className="h-5 w-5 object-contain" />
          Logout
        </button>
      </div>
    </aside>
  )
}

export default DashboardSidebar

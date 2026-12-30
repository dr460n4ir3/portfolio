import { Link, NavLink } from 'react-router'
import emblem from '../assets/emblem.webp'
import { useAuth } from './AuthContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/hire', label: 'Hire Me' },
  { to: '/uploads', label: 'Uploads' },
  { to: '/members', label: 'Members' },
]

function Navbar() {
  const { user, logout } = useAuth()
  const shown = user?.role === 'admin' ? [...links, { to: '/admin', label: 'Admin' }] : links

  return (
    <nav className="bg-black border-b border-line px-4 py-2 flex flex-wrap items-center gap-6">
      <Link to="/" className="flex items-center gap-2">
        <img src={emblem} alt="" className="h-12 w-12" />
        <span className="font-display text-brand">Dr460n4ir3</span>
      </Link>
      <ul className="flex flex-wrap gap-5">
        {shown.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to}
              className={({ isActive }) => `hover:text-brand ${isActive ? 'text-brand' : 'text-white'}`}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
      {user && <button onClick={logout} className="ml-auto hover:text-brand">Sign out</button>}
    </nav>
  )
}

export default Navbar

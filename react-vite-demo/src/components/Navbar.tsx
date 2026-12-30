import { Link } from 'react-router'
import { useAuth } from './AuthContext'

function Navbar() {
  const { signedIn, logout } = useAuth()

  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <ul className="flex gap-6">
        <li><Link to="/" className="hover:text-orange-500">Home</Link></li>
        <li><Link to="/about" className="hover:text-orange-500">About</Link></li>
        <li><Link to="/hire" className="hover:text-orange-500">Hire Me</Link></li>
        <li><Link to="/uploads" className="hover:text-orange-500">Uploads</Link></li>
        <li><Link to="/members" className="hover:text-orange-500">Members</Link></li>
        
      </ul>
      {signedIn && <button onClick={logout} className="hover:text-orange-500">Sign out</button>}
    </nav>
  )
}

export default Navbar
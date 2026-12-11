```jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    const confirmLogout = window.confirm('Do you want to logout?')

    if (confirmLogout) {
      logout()
      closeMenu()
      navigate('/')
    }
  }

  const navLinkClass =
    'block py-2 text-sm font-medium hover:text-purple-400 transition'

  return (
    <header className="fixed top-0 left-0 right-0 glass z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="text-2xl sm:text-3xl font-bold gradient-text"
          >
            Memers Guru
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className={navLinkClass}>Home</Link>
            <Link to="/templates" className={navLinkClass}>Templates</Link>
            <Link to="/memes" className={navLinkClass}>Memes</Link>

            {user && (
              <>
                <Link to="/upload" className={navLinkClass}>Upload</Link>
                <Link to="/my-uploads" className={navLinkClass}>My Uploads</Link>

                <Link
                  to="/profile"
                  className="flex items-center gap-2"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center font-bold">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <span className="text-sm font-semibold">
                    {user.name?.split(' ')[0]}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            )}

            {!user && (
              <Link
                to="/login"
                className="bg-primary px-4 py-2 rounded-xl font-semibold hover:opacity-90 transition text-sm"
              >
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="lg:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-1">

            <Link to="/" onClick={closeMenu} className={navLinkClass}>
              Home
            </Link>

            <Link to="/templates" onClick={closeMenu} className={navLinkClass}>
              Templates
            </Link>

            <Link to="/memes" onClick={closeMenu} className={navLinkClass}>
              Memes
            </Link>

            {user ? (
              <>
                <Link to="/upload" onClick={closeMenu} className={navLinkClass}>
                  Upload
                </Link>

                <Link to="/my-uploads" onClick={closeMenu} className={navLinkClass}>
                  My Uploads
                </Link>

                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="flex items-center gap-3 py-2"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center font-bold">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <span className="text-sm font-semibold">
                    {user.name?.split(' ')[0]}
                  </span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 mt-1 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="bg-primary px-4 py-2 mt-2 rounded-xl font-semibold text-center hover:opacity-90 transition text-sm"
              >
                Login
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
```

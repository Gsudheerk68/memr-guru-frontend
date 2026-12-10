
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e) => {
    e?.preventDefault()

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    try {
      setLoading(true)
      setError('')

      await register(name.trim(), email.trim(), password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = () => {
    window.location.href =
      'https://memer-guru-version-2-o-1.onrender.com/api/auth/google'
  }

  const inputStyle =
    'w-full min-w-0 rounded-xl border border-white/10 bg-surface px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/30 sm:py-4 sm:text-base'

  return (
    <main className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-3 py-8 sm:px-6 sm:py-12">
      <section className="glass w-full max-w-md rounded-2xl p-5 shadow-xl sm:rounded-3xl sm:p-8">

        <div className="mb-7 text-center sm:mb-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Create Account 🎭
          </h1>

          <p className="mt-2 text-sm text-gray-400 sm:text-base">
            Join Memers Guru and start sharing
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="grid gap-4">

          <div className="grid gap-2">
            <label htmlFor="name" className="text-sm font-medium text-gray-300">
              Full Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              className={inputStyle}
              required
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-300">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              className={inputStyle}
              required
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-300">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password (minimum 6 characters)"
              autoComplete="new-password"
              minLength={6}
              className={inputStyle}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 min-h-12 w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-gray-400 sm:text-sm">OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-white/10 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:text-base"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt=""
            className="h-5 w-5"
          />
          Continue with Google
        </button>

        <p className="mt-7 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Login
          </Link>
        </p>

      </section>
    </main>
  )
}


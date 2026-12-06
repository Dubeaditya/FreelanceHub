import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2
} from 'lucide-react'
import API from '../services/api'

export default function Auth() {
  const navigate = useNavigate()

  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('freelancer')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim().toLowerCase()

    if (!cleanEmail || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (!isLogin && !name.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    try {
      setLoading(true)

      const endpoint = isLogin
        ? '/auth/login'
        : '/auth/register'

      const payload = isLogin
        ? {
            email: cleanEmail,
            password
          }
        : {
            name: name.trim(),
            email: cleanEmail,
            password,
            role
          }

      const response = await API.post(endpoint, payload)

      const { token, user } = response.data

      if (!token || !user) {
        throw new Error('Invalid response received from server.')
      }

      const userRole = String(user.role || '')
        .trim()
        .toLowerCase()

      if (!['freelancer', 'client'].includes(userRole)) {
        throw new Error('Invalid account role.')
      }

      const loggedInUser = {
        id: user.id,
        _id: user.id,
        name: user.name,
        email: user.email,
        role: userRole
      }

      // Save authentication details
      localStorage.setItem('freelancehub_token', token)

      localStorage.setItem(
        'freelancehub_current_user',
        JSON.stringify(loggedInUser)
      )

      // Redirect according to account role
      if (userRole === 'client') {
        navigate('/client-dashboard')
      } else {
        navigate('/dashboard')
      }

    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.'

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">

        <div className="relative hidden overflow-hidden bg-[#071b2e] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500 p-3">
              <BriefcaseBusiness size={25} />
            </div>

            <span className="text-2xl font-black">
              Freelance<span className="text-emerald-400">Hub.</span>
            </span>
          </Link>

          <div className="relative max-w-lg">
            <p className="mb-5 font-bold uppercase tracking-widest text-emerald-400">
              Your future starts here
            </p>

            <h1 className="text-5xl font-black leading-tight">
              Turn your skills into opportunities.
            </h1>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              Connect with great clients, discover exciting projects,
              and build a career on your own terms.
            </p>

            <div className="mt-10 space-y-5">
              {[
                'Discover projects that match your skills',
                'Connect with clients around the world',
                'Build your professional portfolio'
              ].map(item => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-400" size={21} />
                  <span className="text-slate-200">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative text-sm text-slate-400">
            © 2026 FreelanceHub. All rights reserved.
          </p>
        </div>

        <div className="flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-2 lg:hidden"
            >
              <div className="rounded-xl bg-emerald-600 p-2.5 text-white">
                <BriefcaseBusiness size={22} />
              </div>

              <span className="text-xl font-black">
                Freelance<span className="text-emerald-600">Hub.</span>
              </span>
            </Link>

            <div className="mb-8">
              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-600">
                Welcome to FreelanceHub
              </p>

              <h2 className="text-3xl font-black text-slate-900">
                {isLogin ? 'Welcome back!' : 'Create your account'}
              </h2>

              <p className="mt-3 text-slate-500">
                {isLogin
                  ? 'Enter your details to access your account.'
                  : 'Join our community and start your journey.'}
              </p>
            </div>

            <div className="mb-7 grid grid-cols-2 rounded-xl bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true)
                  setError('')
                }}
                className={`rounded-lg py-3 text-sm font-bold transition ${
                  isLogin
                    ? 'bg-white text-emerald-700 shadow'
                    : 'text-slate-600'
                }`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLogin(false)
                  setError('')
                }}
                className={`rounded-lg py-3 text-sm font-bold transition ${
                  !isLogin
                    ? 'bg-white text-emerald-700 shadow'
                    : 'text-slate-600'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Full Name
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
                    <User size={19} className="text-slate-400" />

                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full py-3.5 outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
                  <Mail size={19} className="text-slate-400" />

                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full py-3.5 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
                  <Lock size={19} className="text-slate-400" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full py-3.5 outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400"
                  >
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    I want to join as
                  </label>

                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 outline-none"
                  >
                    <option value="freelancer">Freelancer</option>
                    <option value="client">Client</option>
                  </select>
                </div>
              )}

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? 'Login to Account'
                    : 'Create Account'}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
              {isLogin
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError('')
                }}
                className="ml-1 font-bold text-emerald-600 hover:text-emerald-700"
              >
                {isLogin ? 'Sign up' : 'Login'}
              </button>
            </p>

            <Link
              to="/"
              className="mt-7 block text-center text-sm font-semibold text-slate-500 hover:text-emerald-600"
            >
              ← Back to Homepage
            </Link>

          </div>
        </div>
      </div>
    </div>
  )
}

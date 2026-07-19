import { GoogleLogin } from '@react-oauth/google'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { registerStudent, TEST_STUDENTS } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type Tab = 'login' | 'register'

export function LoginPage() {
  const { isAuthenticated, user, login, loginWithPassword, loginAsTestStudent } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('login')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    age: '',
    school: '',
    email: '',
    password: '',
  })
  const [slip, setSlip] = useState<File | null>(null)

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'LIBRARIAN' ? '/librarian' : '/student'} replace />
  }

  async function handlePasswordLogin(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const authUser = await loginWithPassword(loginForm.email, loginForm.password)
      navigate(authUser.role === 'LIBRARIAN' ? '/librarian' : '/student')
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'))
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(event: FormEvent) {
    event.preventDefault()
    if (!slip) {
      setError('Payment slip is required')
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const message = await registerStudent({
        email: registerForm.email,
        password: registerForm.password,
        fullName: registerForm.fullName,
        age: Number(registerForm.age),
        school: registerForm.school,
        paymentSlip: slip,
      })
      setSuccess(message)
      setTab('login')
      setLoginForm({ email: registerForm.email, password: '' })
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  async function handleTestLogin(email: string) {
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const authUser = await loginAsTestStudent(email)
      navigate(authUser.role === 'LIBRARIAN' ? '/librarian' : '/student')
    } catch (err) {
      setError(getErrorMessage(err, 'Test login failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="book-spine-bg relative min-h-screen overflow-hidden text-paper">
      <div className="absolute inset-0 bg-gradient-to-br from-forest/40 via-transparent to-ink/70" />
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
        <p className="animate-fade-up font-display text-6xl font-extrabold tracking-tight text-brass md:text-8xl">
          SLMS
        </p>
        <h1 className="animate-fade-up-delay mt-4 max-w-xl font-display text-3xl font-semibold leading-tight text-paper md:text-4xl">
          Smart Library Management
        </h1>
        <p className="animate-fade-up-delay-2 mt-4 max-w-lg text-lg text-mist/80">
          Students register with email and a payment slip. Librarians sign in with Google.
        </p>

        <div className="animate-fade-up-delay-2 mt-10 grid max-w-3xl gap-6 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="rounded-xl border border-brass/30 bg-ink/45 p-5 backdrop-blur-sm">
            <div className="mb-4 flex gap-2">
              {(['login', 'register'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setTab(value)
                    setError(null)
                    setSuccess(null)
                  }}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize ${
                    tab === value ? 'bg-brass text-ink' : 'bg-paper/10 text-paper'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            {tab === 'login' ? (
              <form className="space-y-3" onSubmit={handlePasswordLogin}>
                <input
                  required
                  type="email"
                  placeholder="Email"
                  className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="Password"
                  className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-50"
                >
                  {loading ? 'Signing in…' : 'Sign in as student'}
                </button>
              </form>
            ) : (
              <form className="space-y-3" onSubmit={handleRegister}>
                <input
                  required
                  placeholder="Full name"
                  className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                  value={registerForm.fullName}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, fullName: e.target.value }))}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="number"
                    min={10}
                    max={120}
                    placeholder="Age"
                    className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                    value={registerForm.age}
                    onChange={(e) => setRegisterForm((f) => ({ ...f, age: e.target.value }))}
                  />
                  <input
                    required
                    placeholder="School / university"
                    className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                    value={registerForm.school}
                    onChange={(e) => setRegisterForm((f) => ({ ...f, school: e.target.value }))}
                  />
                </div>
                <input
                  required
                  type="email"
                  placeholder="Email"
                  className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="Password (min 8 characters)"
                  className="w-full rounded-lg border border-mist/20 bg-ink/40 px-3 py-2 text-sm text-paper placeholder:text-mist/50"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
                />
                <label className="block text-sm text-mist/80">
                  Payment slip (JPEG, PNG, or PDF)
                  <input
                    required
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="mt-1 block w-full text-xs text-mist"
                    onChange={(e) => setSlip(e.target.files?.[0] ?? null)}
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-50"
                >
                  {loading ? 'Submitting…' : 'Submit registration'}
                </button>
              </form>
            )}

            {success ? <p className="mt-3 text-sm text-brass">{success}</p> : null}
            {error ? <p className="mt-3 text-sm text-brass">{error}</p> : null}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl bg-paper/10 p-4 backdrop-blur-sm ring-1 ring-brass/30">
              <p className="mb-3 text-xs uppercase tracking-[0.16em] text-brass">Librarian</p>
              {loading ? (
                <p className="text-sm text-mist">Working…</p>
              ) : (
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    if (!credentialResponse.credential) {
                      setError('Google did not return a credential')
                      return
                    }
                    setLoading(true)
                    setError(null)
                    try {
                      const authUser = await login(credentialResponse.credential)
                      navigate(authUser.role === 'LIBRARIAN' ? '/librarian' : '/student')
                    } catch (err) {
                      setError(getErrorMessage(err, 'Google login failed'))
                    } finally {
                      setLoading(false)
                    }
                  }}
                  onError={() => setError('Google sign-in was cancelled or failed')}
                  theme="filled_black"
                  shape="rectangular"
                  text="signin_with"
                  size="large"
                  width="280"
                />
              )}
            </div>

            <div className="rounded-xl border border-brass/30 bg-ink/40 p-4 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.16em] text-brass">Demo students</p>
              <p className="mt-1 text-sm text-mist/70">Pre-approved accounts · password `password123`</p>
              <div className="mt-3 flex flex-col gap-2">
                {TEST_STUDENTS.map((student) => (
                  <button
                    key={student.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleTestLogin(student.email)}
                    className="rounded-lg bg-paper/10 px-4 py-2.5 text-left text-sm font-semibold text-paper ring-1 ring-mist/20 transition hover:bg-paper/20 disabled:opacity-50"
                  >
                    <span className="block">{student.label}</span>
                    <span className="block text-xs font-normal text-mist/60">{student.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

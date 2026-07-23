import { GoogleLogin } from '@react-oauth/google'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { registerStudent, TEST_STUDENTS } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { AuthLayout } from '../layouts/AuthLayout'

type Mode = 'login' | 'register'

/** Google Identity button max width is 400px — keep form in sync. */
const GOOGLE_BTN_MAX_WIDTH = 400

const fieldClass =
  'w-full rounded-md border border-ink/12 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/40 outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20'

const labelClass = 'mb-1 block text-xs font-semibold text-ink'

export function LoginPage({ initialMode = 'login' }: { initialMode?: Mode }) {
  const { isAuthenticated, user, login, loginWithPassword, loginAsTestStudent } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mode: Mode = location.pathname === '/register' ? 'register' : initialMode
  const googleWrapRef = useRef<HTMLDivElement>(null)
  const [googleWidth, setGoogleWidth] = useState(GOOGLE_BTN_MAX_WIDTH)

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

  useEffect(() => {
    setError(null)
    if (mode === 'register') setSuccess(null)
  }, [mode])

  useEffect(() => {
    const state = location.state as { success?: string; email?: string } | null
    if (!state?.success && !state?.email) return
    if (state.success) setSuccess(state.success)
    if (state.email) setLoginForm((f) => ({ ...f, email: state.email!, password: '' }))
    navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    if (mode !== 'login' || loading || isAuthenticated) return
    const el = googleWrapRef.current
    if (!el) return

    const update = () => {
      const next = Math.min(
        GOOGLE_BTN_MAX_WIDTH,
        Math.max(200, Math.floor(el.getBoundingClientRect().width)),
      )
      setGoogleWidth((prev) => (prev === next ? prev : next))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [mode, loading, isAuthenticated])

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
      setLoginForm({ email: registerForm.email, password: '' })
      navigate('/login', {
        replace: true,
        state: { success: message, email: registerForm.email },
      })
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
    <AuthLayout>
      {mode === 'login' ? (
        <>
          <h1 className="font-display text-xl font-bold tracking-tight text-ink">
            Login to your account
          </h1>
          <p className="mt-1 text-xs text-ink/55">
            Students use email; librarians continue with Google.
          </p>

          <form className="mt-4 space-y-2.5" onSubmit={handlePasswordLogin}>
            <div>
              <label className={labelClass} htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                required
                type="email"
                placeholder="Enter your email"
                className={fieldClass}
                value={loginForm.email}
                onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                required
                type="password"
                minLength={8}
                placeholder="Enter your password"
                className={fieldClass}
                value={loginForm.password}
                onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-forest-deep disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Sign in as student'}
            </button>
          </form>

          <div className="my-3 flex items-center gap-3">
            <div className="h-px flex-1 bg-ink/10" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-ink/40">
              or continue with
            </span>
            <div className="h-px flex-1 bg-ink/10" />
          </div>

          <div className="space-y-2.5">
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                Librarian
              </p>
              {loading ? (
                <p className="text-sm text-ink/50">Working…</p>
              ) : (
                <div
                  ref={googleWrapRef}
                  className="google-signin-full w-full"
                >
                  <GoogleLogin
                    key={googleWidth}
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
                    theme="outline"
                    shape="rectangular"
                    text="signin_with"
                    size="large"
                    width={String(googleWidth)}
                  />
                </div>
              )}
            </div>

            <div className="rounded-md border border-forest/15 bg-mist/60 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                Demo students
              </p>
              <p className="mt-0.5 text-[11px] text-ink/50">
                Password <code className="text-danger">password123</code>
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {TEST_STUDENTS.map((student) => (
                  <button
                    key={student.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleTestLogin(student.email)}
                    className="rounded-md border border-ink/10 bg-white px-2 py-1.5 text-left transition hover:border-forest/40 hover:bg-paper disabled:opacity-50"
                  >
                    <span className="block truncate text-xs font-semibold text-ink">
                      {student.label}
                    </span>
                    <span className="block truncate text-[10px] text-ink/45">{student.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {success ? <p className="mt-2 text-xs font-medium text-forest">{success}</p> : null}
          {error ? <p className="mt-2 text-xs font-medium text-danger">{error}</p> : null}

          <p className="mt-4 text-center text-xs text-ink/55">
            New on our platform?{' '}
            <Link to="/register" className="font-semibold text-forest hover:underline">
              Create an account
            </Link>
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display text-xl font-bold tracking-tight text-ink">
            Create an account
          </h1>
          <p className="mt-1 text-xs text-ink/55">
            Register as a student with your details and a payment slip.
          </p>

          <form className="mt-4 space-y-2.5" onSubmit={handleRegister}>
            <div>
              <label className={labelClass} htmlFor="reg-name">
                Full name
              </label>
              <input
                id="reg-name"
                required
                placeholder="Enter your full name"
                className={fieldClass}
                value={registerForm.fullName}
                onChange={(e) => setRegisterForm((f) => ({ ...f, fullName: e.target.value }))}
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="reg-age">
                  Age
                </label>
                <input
                  id="reg-age"
                  required
                  type="number"
                  min={10}
                  max={120}
                  placeholder="Age"
                  className={fieldClass}
                  value={registerForm.age}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, age: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="reg-school">
                  School / university
                </label>
                <input
                  id="reg-school"
                  required
                  placeholder="Your school"
                  className={fieldClass}
                  value={registerForm.school}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, school: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                required
                type="email"
                placeholder="Enter your email"
                className={fieldClass}
                value={registerForm.email}
                onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                required
                type="password"
                minLength={8}
                placeholder="Min 8 characters"
                className={fieldClass}
                value={registerForm.password}
                onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="reg-slip">
                Payment slip
              </label>
              <input
                id="reg-slip"
                required
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="block w-full text-xs text-ink/70 file:mr-2 file:rounded-md file:border-0 file:bg-forest/10 file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-forest"
                onChange={(e) => setSlip(e.target.files?.[0] ?? null)}
              />
              <p className="mt-0.5 text-[10px] text-ink/45">JPEG, PNG, or PDF</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-forest px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-forest-deep disabled:opacity-50"
            >
              {loading ? 'Submitting…' : 'Submit registration'}
            </button>
          </form>

          {error ? <p className="mt-2 text-xs font-medium text-danger">{error}</p> : null}

          <p className="mt-4 text-center text-xs text-ink/55">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-forest hover:underline">
              Login
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}

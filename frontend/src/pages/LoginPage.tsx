import { GoogleLogin } from '@react-oauth/google'
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { TEST_STUDENTS } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function LoginPage() {
  const { isAuthenticated, user, login, loginAsTestStudent } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'LIBRARIAN' ? '/librarian' : '/student'} replace />
  }

  async function handleTestLogin(email: string) {
    setLoading(true)
    setError(null)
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
        <p className="animate-fade-up-delay-2 mt-4 max-w-md text-lg text-mist/80">
          Sign in with Google as librarian, or use a test student account for demos.
        </p>

        <div className="animate-fade-up-delay-2 mt-10 inline-flex max-w-md flex-col gap-4">
          <div className="rounded-xl bg-paper/10 p-3 backdrop-blur-sm ring-1 ring-brass/30 transition hover:ring-brass/60">
            {loading ? (
              <p className="px-4 py-2 text-sm text-mist">Signing you in…</p>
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
            <p className="text-xs uppercase tracking-[0.16em] text-brass">Test student logins</p>
            <p className="mt-1 text-sm text-mist/70">
              No Google needed — use these for borrow/reserve testing.
            </p>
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

          {error ? <p className="text-sm text-brass">{error}</p> : null}
        </div>
      </div>
    </div>
  )
}

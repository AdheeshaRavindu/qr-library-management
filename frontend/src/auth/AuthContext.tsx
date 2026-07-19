import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loginWithDevEmail, loginWithEmailPassword, loginWithGoogle } from '../api/auth'
import { STORAGE_KEY } from '../api/client'
import type { AuthResponse, AuthUser, UserRole } from '../types/api'

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (idToken: string) => Promise<AuthUser>
  loginWithPassword: (email: string, password: string) => Promise<AuthUser>
  loginAsTestStudent: (email: string) => Promise<AuthUser>
  logout: () => void
  hasRole: (role: UserRole) => boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function loadStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

function toAuthUser(response: AuthResponse): AuthUser {
  return {
    token: response.token,
    userId: response.userId,
    email: response.email,
    fullName: response.fullName,
    role: response.role,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadStoredUser())

  const persist = useCallback((authUser: AuthUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
    setUser(authUser)
    return authUser
  }, [])

  const login = useCallback(
    async (idToken: string) => persist(toAuthUser(await loginWithGoogle(idToken))),
    [persist],
  )

  const loginWithPassword = useCallback(
    async (email: string, password: string) =>
      persist(toAuthUser(await loginWithEmailPassword(email, password))),
    [persist],
  )

  const loginAsTestStudent = useCallback(
    async (email: string) => persist(toAuthUser(await loginWithDevEmail(email))),
    [persist],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      loginWithPassword,
      loginAsTestStudent,
      logout,
      hasRole: (role) => user?.role === role,
    }),
    [user, login, loginWithPassword, loginAsTestStudent, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

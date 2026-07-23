import type { ReactNode } from 'react'
import campusLogo from '../assets/Campus Logo.png'
import libraryImage from '../assets/library2.jpeg'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-paper lg:flex-row">
      <div className="relative h-28 w-full shrink-0 overflow-hidden sm:h-32 lg:hidden">
        <img
          src={libraryImage}
          alt=""
          className="auth-hero-image absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
        <p className="absolute bottom-3 left-4 font-display text-lg font-bold text-paper">
          Horizon Library
        </p>
      </div>

      <aside className="relative hidden h-full w-[48%] shrink-0 overflow-hidden lg:block">
        <img
          src={libraryImage}
          alt=""
          className="auth-hero-image absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-forest/20 to-transparent" />
        <p className="absolute bottom-8 left-8 font-display text-3xl font-bold tracking-tight text-paper drop-shadow-md">
          Horizon Library
        </p>
      </aside>

      <div className="flex min-h-0 w-full flex-1 flex-col justify-center overflow-y-auto px-5 py-4 sm:px-8 lg:w-[52%] lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="animate-fade-up mb-4 flex items-center gap-2.5">
            <img
              src={campusLogo}
              alt="Horizon Library"
              className="h-10 w-10 object-contain"
            />
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-danger">
                Horizon Library
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-forest">
                Horizon Campus
              </p>
            </div>
          </div>
          <div className="animate-fade-up-delay">{children}</div>
        </div>
      </div>
    </div>
  )
}

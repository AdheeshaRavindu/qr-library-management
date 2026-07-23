import { useAuth } from '../../auth/AuthContext'
import { PageHeader } from '../../components/PageHeader'

export function ProfilePage() {
  const { user, logout } = useAuth()

  return (
    <div>
      <PageHeader title="Profile" subtitle="Your Horizon Library account details." />
      <div className="panel max-w-md space-y-3 p-6">
        <Row label="Name" value={user?.fullName ?? '—'} />
        <Row label="Email" value={user?.email ?? '—'} />
        <Row label="Role" value={user?.role ?? '—'} />
        <Row label="User ID" value={String(user?.userId ?? '—')} />
        <button
          type="button"
          onClick={logout}
          className="mt-4 rounded-xl border border-forest/25 px-4 py-2 text-sm font-semibold text-forest hover:bg-mist"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">{label}</p>
      <p className="mt-0.5 font-medium text-ink">{value}</p>
    </div>
  )
}

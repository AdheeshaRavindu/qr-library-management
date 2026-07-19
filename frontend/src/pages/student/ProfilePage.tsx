import { useAuth } from '../../auth/AuthContext'
import { PageHeader } from '../../components/PageHeader'

export function ProfilePage() {
  const { user, logout } = useAuth()

  return (
    <div>
      <PageHeader title="Profile" subtitle="Your account details from Google sign-in." />
      <div className="max-w-md space-y-3 rounded-xl border border-forest/10 bg-white p-6">
        <Row label="Name" value={user?.fullName ?? '—'} />
        <Row label="Email" value={user?.email ?? '—'} />
        <Row label="Role" value={user?.role ?? '—'} />
        <Row label="User ID" value={String(user?.userId ?? '—')} />
        <button
          type="button"
          onClick={logout}
          className="mt-4 rounded-lg border border-forest/25 px-4 py-2 text-sm font-semibold text-forest hover:bg-mist"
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
      <p className="text-xs uppercase tracking-wider text-ink/45">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}

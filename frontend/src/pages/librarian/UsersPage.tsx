import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { circulationRecords, userBorrowStats } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { listUsers, openPaymentSlip, updateUserApproval } from '../../api/catalog'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import type { ApprovalStatus, UserSummary } from '../../types/api'

export function UsersPage() {
  const toast = useToast()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus | ''>('PENDING')
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null)
  const [activityStatus, setActivityStatus] = useState<'ACTIVE' | 'RETURNED' | ''>('')

  const users = useQuery({
    queryKey: ['users', role, approvalStatus],
    queryFn: () => listUsers(role || undefined, approvalStatus || undefined),
  })
  const stats = useQuery({ queryKey: ['user-borrow-stats'], queryFn: userBorrowStats })
  const activity = useQuery({
    queryKey: ['user-activity', selectedUser?.id, activityStatus],
    queryFn: () => circulationRecords({ userId: selectedUser!.id, status: activityStatus || undefined }),
    enabled: !!selectedUser,
  })

  const approval = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'APPROVED' | 'REJECTED' }) =>
      updateUserApproval(id, status),
    onSuccess: (_, variables) => {
      toast.push(`Student ${variables.status.toLowerCase()}`, 'success')
      qc.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const needle = search.trim().toLowerCase()
  const rows = (users.data ?? []).filter((user) =>
    !needle || [user.id, user.fullName, user.email, user.school].some((value) =>
      String(value ?? '').toLowerCase().includes(needle),
    ),
  )
  const statsByUserId = new Map(stats.data?.map((item) => [item.userId, item]) ?? [])
  const selectedStats = selectedUser ? statsByUserId.get(selectedUser.id) : undefined

  return (
    <div>
      <PageHeader
        title="Library users"
        subtitle="Approve registrations, review payment slips, and inspect borrowing activity."
      />
      <div className="mb-5 grid gap-3 rounded-xl border border-forest/10 bg-white p-4 md:grid-cols-3">
        <input
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm md:col-span-1"
          placeholder="Search name, email, school, or ID"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="">All roles</option>
          <option value="STUDENT">Students</option>
          <option value="LIBRARIAN">Librarians</option>
        </select>
        <select
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={approvalStatus}
          onChange={(event) => setApprovalStatus(event.target.value as ApprovalStatus | '')}
        >
          <option value="PENDING">Pending approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="">All statuses</option>
        </select>
      </div>

      {!rows.length ? (
        <EmptyState title="No users match these filters" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">School / age</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Borrowed</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Returned</th>
                <th className="px-4 py-3 font-medium">Overdue</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => {
                const userStats = statsByUserId.get(user.id)
                const isStudent = user.role === 'STUDENT'
                const pending = user.approvalStatus === 'PENDING'
                return (
                  <tr key={user.id} className="border-t border-forest/10">
                    <td className="px-4 py-3">
                      <p className="font-medium">{user.fullName}</p>
                      <p className="text-xs text-ink/50">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {isStudent ? (
                        <>
                          <p>{user.school || '—'}</p>
                          <p className="text-xs text-ink/50">{user.age ? `Age ${user.age}` : 'Age —'}</p>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={user.approvalStatus || user.role} />
                    </td>
                    <td className="px-4 py-3">{isStudent ? userStats?.totalBorrowed ?? 0 : '—'}</td>
                    <td className="px-4 py-3">{isStudent ? userStats?.activeBorrowed ?? 0 : '—'}</td>
                    <td className="px-4 py-3">{isStudent ? userStats?.returned ?? 0 : '—'}</td>
                    <td className={`px-4 py-3 font-semibold ${userStats?.overdue ? 'text-danger' : ''}`}>
                      {isStudent ? userStats?.overdue ?? 0 : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-3">
                        {isStudent && user.hasPaymentSlip ? (
                          <button
                            type="button"
                            className="text-sm font-semibold text-forest hover:underline"
                            onClick={async () => {
                              try {
                                await openPaymentSlip(user.id)
                              } catch (err) {
                                toast.push(getErrorMessage(err), 'error')
                              }
                            }}
                          >
                            View slip
                          </button>
                        ) : null}
                        {pending ? (
                          <>
                            <button
                              type="button"
                              disabled={approval.isPending}
                              className="text-sm font-semibold text-forest hover:underline"
                              onClick={() => approval.mutate({ id: user.id, status: 'APPROVED' })}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={approval.isPending}
                              className="text-sm font-semibold text-danger hover:underline"
                              onClick={() => approval.mutate({ id: user.id, status: 'REJECTED' })}
                            >
                              Reject
                            </button>
                          </>
                        ) : null}
                        {isStudent && user.approvalStatus === 'APPROVED' ? (
                          <button
                            type="button"
                            onClick={() => setSelectedUser(user)}
                            className="text-sm font-semibold text-forest hover:underline"
                          >
                            View activity
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser ? (
        <section className="mt-6 rounded-xl border border-forest/15 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-ink/50">Borrowing activity</p>
              <h2 className="font-display text-2xl">{selectedUser.fullName}</h2>
              <p className="text-sm text-ink/60">{selectedUser.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="text-sm font-semibold text-forest hover:underline"
            >
              Close
            </button>
          </div>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Borrowed" value={selectedStats?.totalBorrowed ?? 0} />
            <Stat label="Active" value={selectedStats?.activeBorrowed ?? 0} />
            <Stat label="Returned" value={selectedStats?.returned ?? 0} />
            <Stat label="Overdue" value={selectedStats?.overdue ?? 0} danger />
          </div>
          <div className="mb-3 flex gap-2">
            {([
              { label: 'All', value: '' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Returned', value: 'RETURNED' },
            ] as const).map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActivityStatus(filter.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                  activityStatus === filter.value
                    ? 'bg-forest text-paper'
                    : 'border border-forest/20 text-forest'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          {!activity.data?.content.length ? (
            <p className="text-sm text-ink/60">No activity for this filter.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-forest/10 text-ink/60">
                  <tr>
                    <th className="py-2">Record</th>
                    <th className="py-2">Copy</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Due</th>
                    <th className="py-2">Returned</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.data.content.map((record) => {
                    const overdue =
                      record.status === 'OVERDUE' ||
                      (record.status === 'ACTIVE' && new Date(record.dueDate) < new Date())
                    return (
                      <tr key={record.id} className="border-b border-forest/8">
                        <td className="py-2">#{record.id}</td>
                        <td className="py-2">#{record.copyId}</td>
                        <td className="py-2">
                          <StatusBadge status={overdue ? 'OVERDUE' : record.status} />
                        </td>
                        <td className={overdue ? 'py-2 font-semibold text-danger' : 'py-2'}>
                          {new Date(record.dueDate).toLocaleDateString()}
                        </td>
                        <td className="py-2">
                          {record.returnedAt ? new Date(record.returnedAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}

function Stat({ label, value, danger = false }: { label: string; value: number; danger?: boolean }) {
  return (
    <div className="rounded-lg bg-mist/60 p-3">
      <p className="text-xs uppercase tracking-wider text-ink/50">{label}</p>
      <p className={`mt-1 font-display text-2xl ${danger && value > 0 ? 'text-danger' : 'text-forest'}`}>
        {value}
      </p>
    </div>
  )
}

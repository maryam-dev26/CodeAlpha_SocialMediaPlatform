import { useAuth } from '../hooks/useAuth.ts'

export default function ProfilePage() {
  const { user } = useAuth()

  if (!user) return null

  const createdAt = new Date(user.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="w-full space-y-4 pb-10">
      <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(36,51,51,0.04)]">
        <h1 className="text-2xl font-bold text-ink">{user.name}</h1>
        <p className="mt-1 text-sm text-slate-600">@{user.username}</p>
        <p className="mt-3 text-sm text-ink/80">{user.email}</p>
        <p className="mt-2 text-sm text-slate-500">Joined {createdAt}</p>
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(36,51,51,0.04)]">
        <h2 className="text-lg font-semibold text-ink">About</h2>
        <p className="mt-2 whitespace-pre-wrap text-ink/80">
          {user.bio.trim() || 'No bio added yet.'}
        </p>
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(36,51,51,0.04)]">
        <h2 className="text-lg font-semibold text-ink">Skills</h2>
        {user.skills.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {user.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">No skills added yet.</p>
        )}
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(36,51,51,0.04)]">
        <h2 className="text-lg font-semibold text-ink">Interests</h2>
        {user.interests.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {user.interests.map((interest) => (
              <li
                key={interest}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
              >
                {interest}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">No interests added yet.</p>
        )}
      </section>
    </div>
  )
}

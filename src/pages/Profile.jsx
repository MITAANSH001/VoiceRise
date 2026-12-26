import { useState } from 'react'
import { Pencil, Check } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import { useUser } from '../context/UserContext.jsx'
import { onboardingLevels, onboardingGoals } from '../data/placeholderData.js'

export default function Profile() {
  const { user, updateUser } = useUser()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const [level, setLevel] = useState(user.level)
  const [goals, setGoals] = useState(user.goals)

  const toggleGoal = (g) =>
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))

  const save = () => {
    updateUser({ name: name.trim() || user.name, level, goals })
    setEditing(false)
  }

  const stats = [
    { label: 'Sessions completed', value: 12 },
    { label: 'Total practice time', value: '3h 42m' },
    { label: 'Current streak', value: '4 days' },
  ]

  return (
    <div className="animate-fadeUp max-w-2xl">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        action={
          !editing && (
            <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
              Edit Profile
            </Button>
          )
        }
      />

      <Card className="p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-brand-100 dark:bg-brand-500/20 flex items-center justify-center text-xl font-medium text-brand-600 dark:text-brand-300">
            {(user.name || 'You').charAt(0).toUpperCase()}
          </div>
          <div>
            {editing ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-line dark:border-line-dark bg-transparent px-3 py-1.5 text-ink dark:text-ink-inverted outline-none focus:border-brand-500"
              />
            ) : (
              <p className="font-display text-xl text-ink dark:text-ink-inverted">{user.name || 'Your name'}</p>
            )}
            <p className="text-sm text-ink-faint">{user.level || 'Level not set'}</p>
          </div>
        </div>

        {editing && (
          <div className="mb-6">
            <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-2">Communication level</p>
            <div className="flex flex-wrap gap-2">
              {onboardingLevels.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLevel(opt.label)}
                  className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
                    level === opt.label
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm font-medium text-ink dark:text-ink-inverted mb-2">Goals</p>
        <div className="flex flex-wrap gap-2">
          {(editing ? onboardingGoals : user.goals.length ? user.goals : onboardingGoals.slice(0, 0)).map((g) => {
            const active = editing ? goals.includes(g) : true
            return (
              <button
                key={g}
                disabled={!editing}
                onClick={() => editing && toggleGoal(g)}
                className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-line dark:border-line-dark text-ink-soft dark:text-ink-faint'
                }`}
              >
                {g}
              </button>
            )
          })}
          {!editing && user.goals.length === 0 && (
            <p className="text-sm text-ink-faint">No goals set yet.</p>
          )}
        </div>

        {editing && (
          <Button icon={Check} className="mt-6" onClick={save}>Save changes</Button>
        )}
      </Card>

      <p className="font-display text-lg text-ink dark:text-ink-inverted mb-3">Practice statistics</p>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 text-center">
            <p className="font-display text-xl text-ink dark:text-ink-inverted">{s.value}</p>
            <p className="text-xs text-ink-faint mt-1">{s.label}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

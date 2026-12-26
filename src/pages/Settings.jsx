import { useState } from 'react'
import { Moon, Bell, Mic, Shield, Trash2, UserX } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import Toggle from '../components/Toggle.jsx'

function Row({ icon: Icon, title, description, control }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-line dark:border-line-dark last:border-0">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-500 shrink-0">
          <Icon size={16} strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink dark:text-ink-inverted">{title}</p>
          {description && <p className="text-xs text-ink-faint mt-0.5">{description}</p>}
        </div>
      </div>
      {control}
    </div>
  )
}

export default function Settings() {
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'))
  const [notifications, setNotifications] = useState(true)
  const [micHighQuality, setMicHighQuality] = useState(true)
  const [dataSharing, setDataSharing] = useState(false)

  const toggleDark = (val) => {
    setDarkMode(val)
    document.documentElement.classList.toggle('dark', val)
  }

  return (
    <div className="animate-fadeUp max-w-2xl">
      <PageHeader eyebrow="Account" title="Settings" description="Manage your app and privacy preferences." />

      <p className="text-sm font-medium text-ink-soft dark:text-ink-faint mb-2">Appearance</p>
      <Card className="p-5 mb-6">
        <Row
          icon={Moon}
          title="Dark mode"
          description="Switch between light and dark themes."
          control={<Toggle checked={darkMode} onChange={toggleDark} label="Dark mode" />}
        />
      </Card>

      <p className="text-sm font-medium text-ink-soft dark:text-ink-faint mb-2">Notifications</p>
      <Card className="p-5 mb-6">
        <Row
          icon={Bell}
          title="Practice reminders"
          description="Get nudged to keep your streak going."
          control={<Toggle checked={notifications} onChange={setNotifications} label="Notifications" />}
        />
      </Card>

      <p className="text-sm font-medium text-ink-soft dark:text-ink-faint mb-2">Audio</p>
      <Card className="p-5 mb-6">
        <Row
          icon={Mic}
          title="High-quality recording"
          description="Uses more storage per session."
          control={<Toggle checked={micHighQuality} onChange={setMicHighQuality} label="High quality recording" />}
        />
      </Card>

      <p className="text-sm font-medium text-ink-soft dark:text-ink-faint mb-2">Privacy</p>
      <Card className="p-5 mb-6">
        <Row
          icon={Shield}
          title="Share anonymized data to improve VoiCeRise"
          description="Optional — helps improve AI feedback quality."
          control={<Toggle checked={dataSharing} onChange={setDataSharing} label="Data sharing" />}
        />
        <Row
          icon={Trash2}
          title="Delete recordings"
          description="Remove all stored audio from this device."
          control={<Button variant="secondary" size="sm">Delete</Button>}
        />
      </Card>

      <Card className="p-5 border-coral-400/30">
        <Row
          icon={UserX}
          title="Delete account"
          description="Permanently remove your account and all data."
          control={<Button variant="danger" size="sm">Delete account</Button>}
        />
      </Card>
    </div>
  )
}

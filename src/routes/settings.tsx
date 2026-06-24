import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { Settings, Bell, Moon, Globe, User, Save, RotateCcw, CheckCircle } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface SettingsState {
  displayName: string
  email: string
  language: string
  theme: 'light' | 'dark' | 'auto'
  emailNotifications: boolean
  dealAlerts: boolean
  weeklyDigest: boolean
  compactView: boolean
  timezone: string
}

const DEFAULTS: SettingsState = {
  displayName: '',
  email: '',
  language: 'en',
  theme: 'auto',
  emailNotifications: true,
  dealAlerts: true,
  weeklyDigest: false,
  compactView: false,
  timezone: 'UTC',
}

const STORAGE_KEY = 'app-settings'

function loadSettings(): SettingsState {
  if (typeof window === 'undefined') return DEFAULTS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return DEFAULTS
  }
}

// ─── Route ────────────────────────────────────────────────────────────────────

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[rgba(79,184,178,0.18)] text-[var(--lagoon-deep)]">
        {icon}
      </span>
      <div>
        <h2 className="m-0 text-base font-bold text-[var(--sea-ink)]">{title}</h2>
        <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{description}</p>
      </div>
    </div>
  )
}

function Toggle({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[var(--line)] bg-[color-mix(in_oklab,var(--chip-bg)_70%,transparent)] px-4 py-3 transition hover:border-[color-mix(in_oklab,var(--lagoon-deep)_30%,var(--line))]"
    >
      <div>
        <div className="text-sm font-semibold text-[var(--sea-ink)]">{label}</div>
        {description && <div className="mt-0.5 text-xs text-[var(--sea-ink-soft)]">{description}</div>}
      </div>
      <div className="relative mt-0.5 flex-shrink-0">
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div
          className={`h-6 w-11 rounded-full border transition-colors duration-200 ${
            checked
              ? 'border-[var(--lagoon-deep)] bg-[var(--lagoon-deep)]'
              : 'border-[var(--line)] bg-[color-mix(in_oklab,var(--surface-strong)_60%,transparent)]'
          }`}
        />
        <div
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </div>
    </label>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function SettingsPage() {
  const [form, setForm] = useState<SettingsState>(DEFAULTS)
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)

  // Hydrate from localStorage on mount (avoids SSR mismatch)
  useEffect(() => {
    setForm(loadSettings())
  }, [])

  function patch<K extends keyof SettingsState>(key: K, value: SettingsState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setDirty(true)
    setSaved(false)
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    setSaved(true)
    setDirty(false)
  }

  function handleReset() {
    if (!confirm('Reset all settings to defaults?')) return
    window.localStorage.removeItem(STORAGE_KEY)
    setForm(DEFAULTS)
    setSaved(false)
    setDirty(false)
  }

  return (
    <main className="page-wrap px-4 pb-16 pt-10">
      {/* Page header */}
      <p className="island-kicker mb-2">Configuration</p>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-title m-0 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Settings
        </h1>
        {saved && (
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle size={14} />
            Settings saved
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-[1fr_1fr]">

        {/* ── Profile ─────────────────────────────────────────────────────── */}
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <SectionHeader
            icon={<User size={18} />}
            title="Profile"
            description="Your public display name and contact email."
          />
          <div className="grid gap-4">
            <div>
              <label htmlFor="displayName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Display name
              </label>
              <input
                id="displayName"
                type="text"
                placeholder="Jane Smith"
                value={form.displayName}
                onChange={(e) => patch('displayName', e.target.value)}
                className="demo-input"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="jane@example.com"
                value={form.email}
                onChange={(e) => patch('email', e.target.value)}
                className="demo-input"
              />
            </div>
          </div>
        </section>

        {/* ── Appearance ──────────────────────────────────────────────────── */}
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <SectionHeader
            icon={<Moon size={18} />}
            title="Appearance"
            description="Control how the app looks and feels."
          />
          <div className="grid gap-4">
            <div>
              <label htmlFor="theme" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Theme
              </label>
              <select
                id="theme"
                value={form.theme}
                onChange={(e) => patch('theme', e.target.value as SettingsState['theme'])}
                className="demo-select"
              >
                <option value="auto">Auto (system)</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <Toggle
              id="compactView"
              checked={form.compactView}
              onChange={(v) => patch('compactView', v)}
              label="Compact view"
              description="Reduce spacing in lists and tables."
            />
          </div>
        </section>

        {/* ── Localisation ────────────────────────────────────────────────── */}
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <SectionHeader
            icon={<Globe size={18} />}
            title="Localisation"
            description="Language and timezone preferences."
          />
          <div className="grid gap-4">
            <div>
              <label htmlFor="language" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Language
              </label>
              <select
                id="language"
                value={form.language}
                onChange={(e) => patch('language', e.target.value)}
                className="demo-select"
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="es">Español</option>
                <option value="vi">Tiếng Việt</option>
                <option value="ja">日本語</option>
              </select>
            </div>
            <div>
              <label htmlFor="timezone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--sea-ink-soft)]">
                Timezone
              </label>
              <select
                id="timezone"
                value={form.timezone}
                onChange={(e) => patch('timezone', e.target.value)}
                className="demo-select"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Europe/Paris">Paris (CET)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
                <option value="Asia/Ho_Chi_Minh">Ho Chi Minh City (ICT)</option>
              </select>
            </div>
          </div>
        </section>

        {/* ── Notifications ───────────────────────────────────────────────── */}
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <SectionHeader
            icon={<Bell size={18} />}
            title="Notifications"
            description="Choose which updates you want to receive."
          />
          <div className="grid gap-3">
            <Toggle
              id="emailNotifications"
              checked={form.emailNotifications}
              onChange={(v) => patch('emailNotifications', v)}
              label="Email notifications"
              description="Receive important updates via email."
            />
            <Toggle
              id="dealAlerts"
              checked={form.dealAlerts}
              onChange={(v) => patch('dealAlerts', v)}
              label="Deal stage alerts"
              description="Get notified when a deal changes stage."
            />
            <Toggle
              id="weeklyDigest"
              checked={form.weeklyDigest}
              onChange={(v) => patch('weeklyDigest', v)}
              label="Weekly digest"
              description="A summary of pipeline activity every Monday."
            />
          </div>
        </section>

        {/* ── Actions ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <button
            type="submit"
            disabled={!dirty}
            className="demo-button gap-2 disabled:opacity-50"
          >
            <Save size={15} />
            Save settings
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="demo-button demo-button-secondary gap-2"
          >
            <RotateCcw size={15} />
            Reset to defaults
          </button>
          {dirty && (
            <span className="text-xs text-[var(--sea-ink-soft)]">You have unsaved changes.</span>
          )}
        </div>

      </form>
    </main>
  )
}

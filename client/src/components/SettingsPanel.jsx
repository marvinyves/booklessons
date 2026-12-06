import { useState, useEffect, useRef } from 'react'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Capacitor } from '@capacitor/core'

const TEXT_SIZES = [13, 14, 15, 16, 18]

const DIGEST_TIMES = [
  { label: '7 am', hour: 7 }, { label: '8 am', hour: 8 }, { label: '9 am', hour: 9 },
  { label: '10 am', hour: 10 }, { label: '12 pm', hour: 12 },
  { label: '6 pm', hour: 18 }, { label: '7 pm', hour: 19 },
  { label: '8 pm', hour: 20 }, { label: '9 pm', hour: 21 },
]

const GearIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
    <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

function Toggle({ on, onChange }) {
  return (
    <button
      onClick={() => onChange(!on)}
      style={{
        width: 40, height: 24, borderRadius: 12,
        background: on ? 'var(--accent)' : 'var(--border-2)',
        border: 'none', cursor: 'pointer', padding: 3,
        display: 'flex', alignItems: 'center',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        transform: on ? 'translateX(16px)' : 'translateX(0)',
        transition: 'transform 0.2s',
      }} />
    </button>
  )
}

function Row({ label, sub, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 36 }}>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink)', fontWeight: 500 }}>{label}</p>
        {sub && <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)', marginTop: 1 }}>{sub}</p>}
      </div>
      {children}
    </div>
  )
}

function SectionLabel({ children }) {
  return (
    <p style={{ fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 700, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 10 }}>
      {children}
    </p>
  )
}

function Divider() {
  return <div style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
}

function TestNotificationButton() {
  const [state, setState] = useState('idle') // idle | sent | error
  async function sendTest() {
    setState('idle')
    try {
      const { display } = await LocalNotifications.requestPermissions()
      if (display !== 'granted') { setState('error'); return }
      const at = new Date(Date.now() + 5000)
      await LocalNotifications.schedule({
        notifications: [{
          id: 888888,
          title: 'Lesson Leaf 📖',
          body: 'Notifications are working!',
          schedule: { at },
          smallIcon: 'ic_notification',
        }]
      })
      setState('sent')
    } catch {
      setState('error')
    }
    setTimeout(() => setState('idle'), 4000)
  }
  return (
    <button
      onClick={sendTest}
      style={{
        marginTop: 4, width: '100%', padding: '9px 0', borderRadius: 8,
        fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 500,
        color: state === 'error' ? 'var(--error, #c0392b)' : 'var(--accent)',
        background: 'var(--accent-light)', border: 'none', cursor: 'pointer',
      }}
    >
      {state === 'sent' ? '✓ Test notification sent (5 s)' : state === 'error' ? 'Permission denied — enable in Settings' : 'Send test notification'}
    </button>
  )
}

export default function SettingsPanel({ dark, onToggleDark, textSize, onTextSizeChange, notifPrefs, onPrefsChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const textIdx = TEXT_SIZES.indexOf(textSize) === -1 ? 1 : TEXT_SIZES.indexOf(textSize)

  // Close on outside click / touch
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
    return () => { document.removeEventListener('mousedown', handler); document.removeEventListener('touchstart', handler) }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        title="Settings"
        style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 4,
          color: open ? 'var(--ink)' : 'var(--ink-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'color 0.15s',
        }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.color = 'var(--ink)' }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.color = 'var(--ink-3)' }}
      >
        <GearIcon />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: 272,
          background: 'var(--cream)', border: '1px solid var(--border)',
          borderRadius: 14, boxShadow: '0 8px 32px oklch(18% 0.015 65 / 0.12)',
          zIndex: 200, padding: '16px 18px',
          display: 'flex', flexDirection: 'column', gap: 16,
          animation: 'panel-drop 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          <style>{`
            @keyframes panel-drop {
              from { opacity: 0; transform: translateY(-6px) scale(0.98); }
              to   { opacity: 1; transform: translateY(0) scale(1); }
            }
          `}</style>

          {/* Appearance */}
          <div>
            <SectionLabel>Appearance</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row label="Dark mode">
                <Toggle on={dark} onChange={onToggleDark} />
              </Row>
              <Row label="Text size">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    onClick={() => onTextSizeChange(TEXT_SIZES[Math.max(0, textIdx - 1)])}
                    disabled={textIdx === 0}
                    style={{
                      fontFamily: 'var(--font-serif)', fontSize: 11,
                      color: 'var(--ink-3)', background: 'var(--cream-2)',
                      border: '1px solid var(--border)', borderRadius: 5,
                      width: 28, height: 28, cursor: textIdx === 0 ? 'default' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: textIdx === 0 ? 0.3 : 1, lineHeight: 1,
                    }}
                  >A</button>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    {TEXT_SIZES.map((s, i) => (
                      <div
                        key={s}
                        onClick={() => onTextSizeChange(s)}
                        style={{
                          width: i === textIdx ? 8 : 6,
                          height: i === textIdx ? 8 : 6,
                          borderRadius: '50%', cursor: 'pointer',
                          background: i === textIdx ? 'var(--accent)' : 'var(--border-2)',
                          transition: 'all 0.15s',
                        }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => onTextSizeChange(TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, textIdx + 1)])}
                    disabled={textIdx === TEXT_SIZES.length - 1}
                    style={{
                      fontFamily: 'var(--font-serif)', fontSize: 15,
                      color: 'var(--ink-3)', background: 'var(--cream-2)',
                      border: '1px solid var(--border)', borderRadius: 5,
                      width: 28, height: 28, cursor: textIdx === TEXT_SIZES.length - 1 ? 'default' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: textIdx === TEXT_SIZES.length - 1 ? 0.3 : 1, lineHeight: 1,
                    }}
                  >A</button>
                </div>
              </Row>
            </div>
          </div>

          <Divider />

          {/* Notifications */}
          <div>
            <SectionLabel>Notifications</SectionLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row label="Daily digest" sub="Morning progress update">
                <Toggle on={notifPrefs.digest} onChange={v => onPrefsChange({ digest: v })} />
              </Row>
              {notifPrefs.digest && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 2 }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)' }}>Time</p>
                  <select
                    value={notifPrefs.digestHour}
                    onChange={e => onPrefsChange({ digestHour: parseInt(e.target.value) })}
                    style={{
                      fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink)',
                      background: 'var(--cream-2)', border: '1px solid var(--border)',
                      borderRadius: 6, padding: '4px 8px', cursor: 'pointer', outline: 'none',
                    }}
                  >
                    {DIGEST_TIMES.map(({ label, hour }) => (
                      <option key={hour} value={hour}>{label}</option>
                    ))}
                  </select>
                </div>
              )}
              <Row label="Streak at risk" sub="Alert at 7 pm if streak active">
                <Toggle on={notifPrefs.streakAtRisk} onChange={v => onPrefsChange({ streakAtRisk: v })} />
              </Row>
              <Row label="SRS reminders" sub="Review prompts after applying">
                <Toggle on={notifPrefs.srs} onChange={v => onPrefsChange({ srs: v })} />
              </Row>
              {Capacitor.isNativePlatform() && (
                <TestNotificationButton />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

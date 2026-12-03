import { LocalNotifications } from '@capacitor/local-notifications'
import { Capacitor } from '@capacitor/core'

const isNative = () => Capacitor.isNativePlatform()

// SRS intervals in days after a module is first studied
const SRS_DAYS = [1, 3, 7, 14, 30]

export async function requestNotificationPermission() {
  if (!isNative()) return false
  const { display } = await LocalNotifications.requestPermissions()
  return display === 'granted'
}

export async function checkNotificationPermission() {
  if (!isNative()) return false
  const { display } = await LocalNotifications.checkPermissions()
  return display === 'granted'
}

// Schedule SRS reminders for a book module that was just studied
export async function scheduleModuleReminders(moduleId, bookTitle, moduleTitle) {
  if (!isNative()) return
  const hasPermission = await checkNotificationPermission()
  if (!hasPermission) return

  await cancelModuleReminders(moduleId)

  const now = Date.now()
  const notifications = SRS_DAYS.map((days, i) => {
    const at = new Date(now + days * 24 * 60 * 60 * 1000)
    at.setHours(9, 0, 0, 0)
    return {
      id: notifId(moduleId, i),
      title: 'Time to review 📖',
      body: `${bookTitle} · ${moduleTitle}`,
      schedule: { at },
      smallIcon: 'ic_launcher_foreground',
      extra: { moduleId, bookTitle, moduleTitle },
    }
  })

  await LocalNotifications.schedule({ notifications })
}

export async function cancelModuleReminders(moduleId) {
  if (!isNative()) return
  const pending = await LocalNotifications.getPending()
  const toCancel = pending.notifications
    .filter(n => n.extra?.moduleId === moduleId)
    .map(n => ({ id: n.id }))
  if (toCancel.length) await LocalNotifications.cancel({ notifications: toCancel })
}

export async function cancelAllReminders() {
  if (!isNative()) return
  const pending = await LocalNotifications.getPending()
  if (pending.notifications.length) {
    await LocalNotifications.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) })
  }
}

const DAILY_DIGEST_ID = 999999

// Build the best notification body from the user's books
function buildDigestContent(savedBooks, streak) {
  // 1. Find the most recently accessed in-progress book
  const inProgress = savedBooks
    .filter(b => b.lessonPlan?.modules?.length > 0)
    .map(b => {
      const modules = b.lessonPlan.modules
      const done = modules.filter(m => m.status === 'applied').length
      const total = modules.length
      return { book: b, done, total, lastAccessed: b.lastAccessedAt || b.addedAt }
    })
    .filter(({ done, total }) => done > 0 && done < total)
    .sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed))

  if (inProgress.length > 0) {
    const { book, done, total } = inProgress[0]
    const streakLine = streak > 1 ? ` · ${streak} day streak 🔥` : ''
    return {
      title: `Keep going — ${book.title}`,
      body: `You're ${done} of ${total} modules in${streakLine}`,
    }
  }

  // 2. Fall back to a highlight/note snippet
  const candidates = []
  for (const book of savedBooks) {
    if (!book.lessonPlan) continue
    for (const m of book.lessonPlan.modules) {
      const snippet = m.highlights?.[0] || m.notes?.trim()?.split('\n')[0]
      if (snippet) candidates.push({ book, snippet })
    }
  }

  if (candidates.length > 0) {
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    const preview = pick.snippet.length > 90 ? pick.snippet.slice(0, 90) + '…' : pick.snippet
    const title = streak > 0 ? `🔥 ${streak}-day streak · Morning review` : '📖 Morning review'
    return { title, body: `${pick.book.title}: "${preview}"` }
  }

  return null
}

// Schedule (or reschedule) a daily progress push at the given hour (default 9am)
export async function scheduleDailyDigest(savedBooks, streak, hour = 9) {
  if (!isNative()) return
  const hasPermission = await checkNotificationPermission()
  if (!hasPermission) return

  await cancelDailyDigest()

  const content = buildDigestContent(savedBooks, streak)
  if (!content) return

  const nextRing = new Date()
  nextRing.setDate(nextRing.getDate() + 1)
  nextRing.setHours(hour, 0, 0, 0)

  await LocalNotifications.schedule({
    notifications: [{
      id: DAILY_DIGEST_ID,
      title: content.title,
      body: content.body,
      schedule: { at: nextRing, every: 'day', allowWhileIdle: true },
      smallIcon: 'ic_launcher_foreground',
      extra: { type: 'daily_digest' },
    }]
  })
}

export async function cancelDailyDigest() {
  if (!isNative()) return
  await LocalNotifications.cancel({ notifications: [{ id: DAILY_DIGEST_ID }] })
}

const STREAK_AT_RISK_ID = 999998

// Arm tonight's 7pm at-risk push. Cancel it when the user studies.
export async function scheduleStreakAtRisk(streak) {
  if (!isNative() || streak < 2) return
  if (!await checkNotificationPermission()) return

  await cancelStreakAtRisk()

  const tonight7pm = new Date()
  tonight7pm.setHours(19, 0, 0, 0)
  if (tonight7pm <= new Date()) return // already past 7pm today

  await LocalNotifications.schedule({
    notifications: [{
      id: STREAK_AT_RISK_ID,
      title: `Your 🔥 ${streak}-day streak ends at midnight`,
      body: 'Open one lesson to keep it going →',
      schedule: { at: tonight7pm },
      smallIcon: 'ic_launcher_foreground',
      extra: { type: 'streak_at_risk' },
    }]
  })
}

export async function cancelStreakAtRisk() {
  if (!isNative()) return
  await LocalNotifications.cancel({ notifications: [{ id: STREAK_AT_RISK_ID }] })
}

// Deterministic numeric ID: hash moduleId + interval index into a 32-bit int
function notifId(moduleId, index) {
  let h = 0
  for (let i = 0; i < moduleId.length; i++) {
    h = (Math.imul(31, h) + moduleId.charCodeAt(i)) | 0
  }
  return Math.abs(h) * 10 + index
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function StatCard({ label, value, sub }) {
  return (
    <div style={{
      background: 'var(--cream-2)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '20px 22px',
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 300, color: 'var(--ink)', letterSpacing: '-0.03em', lineHeight: 1 }}>
        {value}
      </p>
      <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
        {label}
      </p>
      {sub && <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>{sub}</p>}
    </div>
  )
}

function StatusBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-3)', width: 90, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ flex: 1, height: 6, background: 'var(--cream-3)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
      </div>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-4)', width: 28, textAlign: 'right', flexShrink: 0 }}>
        {count}
      </span>
    </div>
  )
}

function getBookStatus(book) {
  if (!book.lessonPlan || !book.lessonPlan.modules.length) return 'no-plan'
  const modules = book.lessonPlan.modules
  const applied = modules.filter(m => m.status === 'applied').length
  const active = modules.filter(m => m.status === 'practiced' || m.status === 'learning').length
  if (applied === modules.length) return 'complete'
  if (applied > 0 || active > 0) return 'in-progress'
  return 'not-started'
}

export default function StatsView({ savedBooks, streak, appliedStreak, totalModulesDone }) {
  const totalBooks = savedBooks.length
  const noPlan = savedBooks.filter(b => getBookStatus(b) === 'no-plan').length
  const notStarted = savedBooks.filter(b => getBookStatus(b) === 'not-started').length
  const inProgress = savedBooks.filter(b => getBookStatus(b) === 'in-progress').length
  const complete = savedBooks.filter(b => getBookStatus(b) === 'complete').length

  const totalModules = savedBooks.reduce((acc, b) => acc + (b.lessonPlan?.modules.length ?? 0), 0)
  const totalPracticed = savedBooks.reduce((acc, b) =>
    acc + (b.lessonPlan?.modules.filter(m => m.status === 'practiced').length ?? 0), 0)
  const totalLearning = savedBooks.reduce((acc, b) =>
    acc + (b.lessonPlan?.modules.filter(m => m.status === 'learning').length ?? 0), 0)

  const recentBooks = [...savedBooks]
    .filter(b => b.lastAccessedAt)
    .sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt))
    .slice(0, 5)

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 4 }}>
          Your Progress
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-3)' }}>
          Everything you've learned so far
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginBottom: 36 }}>
        <StatCard label="Day streak" value={streak > 0 ? `🔥 ${streak}` : '—'} sub={streak > 0 ? 'Keep it going' : 'Mark a module applied to start'} />
        <StatCard label="Applied streak" value={appliedStreak > 0 ? `✦ ${appliedStreak}` : '—'} sub={appliedStreak > 0 ? 'Days with real progress' : 'Practice or apply to start'} />
        <StatCard label="Modules mastered" value={totalModulesDone} sub={`of ${totalModules} total`} />
        <StatCard label="Books in library" value={totalBooks} sub={complete > 0 ? `${complete} complete` : null} />
      </div>

      {/* Module breakdown */}
      {totalModules > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 16 }}>
            Module breakdown
          </h2>
          <div style={{ background: 'var(--cream-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <StatusBar label="Applied" count={totalModulesDone} total={totalModules} color="var(--applied)" />
            <StatusBar label="Practiced" count={totalPracticed} total={totalModules} color="var(--practiced)" />
            <StatusBar label="Learning" count={totalLearning} total={totalModules} color="var(--learning)" />
            <StatusBar label="Not started" count={totalModules - totalModulesDone - totalPracticed - totalLearning} total={totalModules} color="var(--cream-3)" />
          </div>
        </div>
      )}

      {/* Books by status */}
      {totalBooks > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 16 }}>
            Books by status
          </h2>
          <div style={{ background: 'var(--cream-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <StatusBar label="Complete" count={complete} total={totalBooks} color="var(--applied)" />
            <StatusBar label="In progress" count={inProgress} total={totalBooks} color="var(--learning)" />
            <StatusBar label="Not started" count={notStarted} total={totalBooks} color="var(--cream-3)" />
            {noPlan > 0 && <StatusBar label="No plan yet" count={noPlan} total={totalBooks} color="var(--border)" />}
          </div>
        </div>
      )}

      {/* Recent activity */}
      {recentBooks.length > 0 && (
        <div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 16 }}>
            Recent activity
          </h2>
          <div style={{ background: 'var(--cream-2)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
            {recentBooks.map((book, i) => {
              const modules = book.lessonPlan?.modules ?? []
              const applied = modules.filter(m => m.status === 'applied').length
              return (
                <div key={book.id} className="activity-row" style={{
                  padding: '14px 20px',
                  borderBottom: i < recentBooks.length - 1 ? '1px solid var(--border)' : 'none',
                }}>
                  <div className="activity-row-title">
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {book.title}
                    </p>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)' }}>
                      {modules.length > 0 ? `${applied}/${modules.length} modules mastered` : 'No plan yet'}
                    </p>
                  </div>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-4)', flexShrink: 0, marginLeft: 16 }}>
                    {formatDate(book.lastAccessedAt)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

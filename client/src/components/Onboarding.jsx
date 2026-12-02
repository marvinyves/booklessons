const FRAMEWORKS = [
  {
    number: '01',
    author: 'Josh Kaufman',
    title: 'The First 20 Hours',
    description: 'Deconstruct the skill, focus on the most impactful sub-skills first, and apply deliberate practice in short focused sessions tied to real life.',
    accent: 'var(--learning)',
    bg: 'var(--learning-bg)',
  },
  {
    number: '02',
    author: 'Scott Young',
    title: 'Ultralearning',
    description: 'Apply directness and retrieval practice — every lesson pushes toward application, not passive reading.',
    accent: 'var(--practiced)',
    bg: 'var(--practiced-bg)',
  },
  {
    number: '03',
    author: 'Barbara Oakley',
    title: 'A Mind for Numbers',
    description: 'Alternate focused and diffuse thinking modes — build in recall and analogies so concepts stick neurologically.',
    accent: 'var(--applied)',
    bg: 'var(--applied-bg)',
  },
]

export default function Onboarding() {
  return (
    <div style={{ marginTop: 40 }}>
      <div style={{ marginBottom: 24 }}>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 10.5, fontWeight: 600,
          color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em',
          marginBottom: 8,
        }}>
          The Learning Science
        </p>
        <p style={{
          fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 300,
          color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 1.3,
          marginBottom: 8,
        }}>
          Three frameworks, synthesized into every lesson.
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-3)', lineHeight: 1.6 }}>
          Search any non-fiction book above to get your first science-backed lesson plan.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {FRAMEWORKS.map(({ number, author, title, description, accent, bg }) => (
          <div key={number} style={{
            display: 'flex', gap: 16,
            padding: '16px 18px',
            background: bg,
            borderRadius: 10,
          }}>
            <div style={{
              fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 300,
              color: accent, lineHeight: 1, flexShrink: 0, marginTop: 2, opacity: 0.7,
            }}>
              {number}
            </div>
            <div>
              <p style={{
                fontFamily: 'var(--font-sans)', fontSize: 10, fontWeight: 600,
                color: accent, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2,
              }}>
                {author}
              </p>
              <p style={{
                fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 400,
                color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 4,
              }}>
                {title}
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.6 }}>
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

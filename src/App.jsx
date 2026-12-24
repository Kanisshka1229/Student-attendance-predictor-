import { useEffect, useMemo, useState } from 'react'

const starter = [
  { id: 1, name: 'Mathematics', held: 40, attended: 34 },
  { id: 2, name: 'Physics', held: 32, attended: 23 },
  { id: 3, name: 'Chemistry', held: 36, attended: 30 }
]

function readSubjects() {
  try {
    const saved = localStorage.getItem('attendai-subjects')
    return saved ? JSON.parse(saved) : starter
  } catch {
    return starter
  }
}

function percent(attended, held) {
  return held > 0 ? Math.round((attended / held) * 100) : 0
}

function recoveryClasses(attended, held, target) {
  if (held <= 0 || target <= 0 || target >= 100) return 0
  if (attended / held >= target / 100) return 0
  return Math.max(0, Math.ceil((target * held - 100 * attended) / (100 - target)))
}

function App() {
  const [subjects, setSubjects] = useState(readSubjects)
  const [target, setTarget] = useState(75)
  const [name, setName] = useState('Student')
  const [newSubject, setNewSubject] = useState('')
  const [held, setHeld] = useState('')
  const [attended, setAttended] = useState('')
  const [selected, setSelected] = useState('')

  useEffect(() => localStorage.setItem('attendai-subjects', JSON.stringify(subjects)), [subjects])

  const totalHeld = subjects.reduce((sum, s) => sum + s.held, 0)
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0)
  const overall = percent(totalAttended, totalHeld)
  const riskCount = subjects.filter(s => percent(s.attended, s.held) < target).length
  const chosen = subjects.find(s => String(s.id) === String(selected)) || subjects[0]

  const summary = useMemo(() => {
    if (!subjects.length) return 'Add your subjects to start tracking attendance.'
    if (riskCount === 0) return 'Your recorded subjects are currently meeting your target.'
    return `${riskCount} subject${riskCount > 1 ? 's are' : ' is'} below your ${target}% target. Review the recovery suggestions below.`
  }, [subjects, riskCount, target])

  function addSubject(e) {
    e.preventDefault()
    const h = Number(held), a = Number(attended)
    if (!newSubject.trim() || !Number.isInteger(h) || !Number.isInteger(a) || h < 1 || a < 0 || a > h) {
      alert('Enter a subject name and valid class totals. Attended classes cannot exceed classes held.')
      return
    }
    setSubjects(prev => [...prev, { id: Date.now(), name: newSubject.trim(), held: h, attended: a }])
    setNewSubject(''); setHeld(''); setAttended('')
  }

  function updateSubject(id, field, value) {
    setSubjects(prev => prev.map(s => {
      if (s.id !== id) return s
      const next = { ...s, [field]: Number(value) }
      if (field === 'attended' && next.attended > next.held) return s
      if (field === 'held' && next.held < next.attended) return s
      return next
    }))
  }

  function addAttendedClass(id) {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, held: s.held + 1, attended: s.attended + 1 } : s))
  }

  function addMissedClass(id) {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, held: s.held + 1 } : s))
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">A</span><span>Attend<span className="brand-ai">AI</span></span></div>
        <div className="side-label">WORKSPACE</div>
        <a className="nav-link active" href="#dashboard">▦ <span>Dashboard</span></a>
        <a className="nav-link" href="#subjects">▤ <span>My subjects</span></a>
        <a className="nav-link" href="#recovery">◷ <span>Recovery planner</span></a>
        <div className="sidebar-note"><div className="note-icon">✦</div><b>Stay on track</b><p>Small attendance improvements can make a difference.</p></div>
        <div className="side-footer">AttendAI · Student tool</div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div><div className="eyebrow">STUDENT OVERVIEW</div><h1>Attendance dashboard</h1></div>
          <label className="student-name">Your name <input value={name} onChange={e => setName(e.target.value)} aria-label="Your name" /></label>
        </header>

        <section className="welcome">
          <div><div className="welcome-tag">YOUR ATTENDANCE, MADE CLEAR</div><h2>Hello, {name.trim() || 'Student'} 👋</h2><p>Understand your current attendance and plan your next classes.</p></div>
          <div className="welcome-symbol">◎</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card"><div className="stat-top"><span>Overall attendance</span><span className="stat-icon blue">％</span></div><strong>{overall}%</strong><small>Across all listed subjects</small><div className="progress"><i style={{ width: `${Math.min(overall, 100)}%` }} /></div></article>
          <article className="stat-card"><div className="stat-top"><span>Classes attended</span><span className="stat-icon green">✓</span></div><strong>{totalAttended}</strong><small>Classes marked attended</small></article>
          <article className="stat-card"><div className="stat-top"><span>Classes missed</span><span className="stat-icon orange">−</span></div><strong>{totalHeld - totalAttended}</strong><small>Classes marked absent</small></article>
          <article className="stat-card"><div className="stat-top"><span>Subjects at risk</span><span className="stat-icon red">!</span></div><strong>{riskCount}</strong><small>Below your {target}% target</small></article>
        </section>

        <section className="content-grid">
          <article className="panel subjects-panel" id="subjects">
            <div className="panel-heading"><div><div className="eyebrow">SUBJECT TRACKER</div><h3>Subject-wise attendance</h3></div><span className="pill">{subjects.length} subjects</span></div>
            {subjects.length === 0 ? <p className="empty">No subjects yet. Add one using the form below.</p> : subjects.map(s => {
              const p = percent(s.attended, s.held)
              const risk = p < target
              return <div className="subject-row" key={s.id}>
                <div className="subject-line"><div><b>{s.name}</b><small>{s.attended} attended out of {s.held} classes</small></div><div className="subject-percent">{p}%<span className={risk ? 'risk-text' : 'safe-text'}>{risk ? 'Needs attention' : 'On track'}</span></div></div>
                <div className="progress subject-progress"><i className={risk ? 'low' : ''} style={{ width: `${Math.min(p, 100)}%` }} /></div>
                <div className="quick-actions"><button onClick={() => addAttendedClass(s.id)}>＋ Attended class</button><button onClick={() => addMissedClass(s.id)}>＋ Missed class</button><button className="delete" onClick={() => setSubjects(prev => prev.filter(x => x.id !== s.id))}>Remove</button></div>
              </div>
            })}
            <form className="add-form" onSubmit={addSubject}>
              <h4>Add a subject</h4>
              <div className="form-grid"><input placeholder="Subject name" value={newSubject} onChange={e => setNewSubject(e.target.value)} required /><input type="number" min="1" placeholder="Classes held" value={held} onChange={e => setHeld(e.target.value)} required /><input type="number" min="0" placeholder="Classes attended" value={attended} onChange={e => setAttended(e.target.value)} required /><button className="primary-btn">Add subject</button></div>
            </form>
          </article>

          <aside className="panel insight-panel">
            <div className="eyebrow">ATTENDANCE INSIGHT</div><h3>Risk overview</h3>
            <div className={`risk-banner ${riskCount ? 'attention' : 'good'}`}><span>{riskCount ? '!' : '✓'}</span><div><b>{riskCount ? 'Attention needed' : 'Looking good'}</b><p>{summary}</p></div></div>
            <label className="target-label">Required attendance target <b>{target}%</b></label>
            <input className="target-slider" type="range" min="50" max="95" value={target} onChange={e => setTarget(Number(e.target.value))} />
            <div className="range-labels"><span>50%</span><span>95%</span></div>
            <p className="disclaimer">Set this to the minimum required by your institution. Confirm official rules with your college.</p>
          </aside>
        </section>

        <section className="panel recovery-panel" id="recovery">
          <div className="panel-heading"><div><div className="eyebrow">PLAN AHEAD</div><h3>Attendance recovery planner</h3><p className="muted">Estimate how many consecutive classes you need to attend to reach your target.</p></div><span className="planner-icon">⌁</span></div>
          {subjects.length ? <div className="recovery-result">
            <label htmlFor="subject-select">Choose a subject</label>
            <select id="subject-select" value={chosen?.id ?? ''} onChange={e => setSelected(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            {chosen && <div className="result-box"><div><small>Current attendance</small><b>{percent(chosen.attended, chosen.held)}%</b></div><div><small>Classes to attend in a row</small><b>{recoveryClasses(chosen.attended, chosen.held, target)}</b></div><div><small>Target attendance</small><b>{target}%</b></div></div>}
          </div> : <p className="empty">Add a subject to use the recovery planner.</p>}
          <p className="disclaimer">Estimate assumes every next class is attended and no additional absences occur. This is a planning aid, not an official college attendance record.</p>
        </section>
        <footer>AttendAI <span>•</span> Attendance awareness and planning tool</footer>
      </main>
    </div>
  )
}

export default App

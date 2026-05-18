// screens-student.jsx — Student-role Bible School flows
// Browse → Course detail (browse-only) → Batch request → My Learning
// → Course view (with locked semester) → Subject → Lesson (YouTube + attachments)

// 1. Bible School home for student — Browse + My Learning intro
function ScreenStudentBibleHome() {
  return (
    <Phone>
      <AppBar back title="Bible School" right={
        <button className="icon-btn"><Ico name="search" size={18} /></button>
      } />

      <SectionNav active="continue" tabs={[
        { id: 'continue', label: 'Continue', icon: 'play' },
        { id: 'mine', label: 'My Learning', icon: 'bookOpen', count: 2, nav: 's-mine' },
        { id: 'browse', label: 'Browse', icon: 'grid', nav: 's-browse' },
      ]} />

      <div className="px" style={{ paddingTop: 4 }}>
        <div className="hero-card" style={{ marginLeft: 0, marginRight: 0, padding: 18, borderRadius: 20 }}>
          <div className="row-flex" style={{ marginBottom: 8 }}>
            <span className="badge badge--accent">Student · since Feb 2026</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: '#fff', margin: '0 0 6px', letterSpacing: '-0.01em' }}>
            Ready to <span style={{ color: 'var(--color-accent)' }}>keep going?</span>
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: '0 0 14px' }}>
            You've completed 3 lessons this week.
          </p>
          <div className="continue-dark" data-nav-to="s-lesson">
            <span className="play"><Ico name="play" size={20} /></span>
            <div className="grow">
              <div className="lbl">Continue learning</div>
              <div className="t">Foundations · Faith vs. Works</div>
              <div className="progress-bar"><i style={{ width: '62%' }} /></div>
            </div>
          </div>
        </div>
      </div>

      <Segments segs={[
        { id: 'mine', label: 'My Learning', count: 2 },
        { id: 'browse', label: 'Browse' },
      ]} active="mine" />

      <div className="px" style={{ paddingBottom: 80 }}>
        {[
          { eyebrow: 'FOUNDATIONS', t: 'Foundations of Faith', meta: '12 lessons · 4h 20m', pct: 62, students: 482, color: 'lime' },
          { eyebrow: 'DISCIPLESHIP', t: 'Discipleship 101', meta: '15 lessons · 5h 10m', pct: 18, students: 318, color: 'mint' },
        ].map((c, i) => (
          <div key={i} className="card" data-nav-to="s-course" style={{ padding: 0, overflow: 'hidden', marginBottom: 12, display: 'grid', gridTemplateColumns: '92px 1fr' }}>
            <div className={`cover cover--${c.color}`} style={{ borderRadius: 0, aspectRatio: 'auto' }}>
              <Ico name="bookOpen" size={30} color="var(--color-primary)" />
            </div>
            <div style={{ padding: 12 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 10, color: 'var(--color-body-green)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 2 }}>{c.eyebrow}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15, color: 'var(--color-primary)', lineHeight: 1.2 }}>{c.t}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', margin: '4px 0 8px' }}>
                <Ico name="layers" size={11} /> {c.meta}
              </div>
              <div className="row-flex" style={{ gap: 8 }}>
                <div className="progress-bar" style={{ flex: 1 }}><i style={{ width: `${c.pct}%` }} /></div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 11, color: 'var(--color-primary)' }}>{c.pct}%</span>
              </div>
            </div>
          </div>
        ))}

        <SectH title="Browse by track" action="See all" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { t: 'New Believer', c: 'lime', i: 'smile' },
            { t: 'Discipleship', c: 'mint', i: 'users' },
            { t: 'Leadership',  c: 'sand', i: 'award' },
            { t: 'Outreach',    c: 'sky',  i: 'send' },
          ].map((t, i) => (
            <div key={i} className="card" data-nav-to="s-browse" style={{ padding: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: `var(--color-${t.c === 'lime' ? 'accent' : 'light-gray'})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: 10 }}>
                <Ico name={t.i} size={20} />
              </div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{t.t}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', marginTop: 2 }}>
                {[6, 4, 3, 2][i]} courses
              </div>
            </div>
          ))}
        </div>
      </div>
      <MemberStudentNav active="bible" />
      <Fab icon="play" label="Resume lesson" kind="accent" data-nav-to="s-lesson" />
    </Phone>
  );
}

// 2. Browse courses (all)
function ScreenStudentBrowse() {
  const courses = [
    { t: 'Foundations of Faith', s: 'For new believers — start here', sems: 2, batch: 'June 2026 batch', open: true, c: 'lime' },
    { t: 'Discipleship 101', s: 'Walking the way of Jesus', sems: 3, batch: 'June 2026 batch', open: true, c: 'mint' },
    { t: 'Leadership Track — G12', s: 'For aspiring cell leaders', sems: 4, batch: 'July 2026 batch', open: true, c: 'sand' },
    { t: 'Outreach & Evangelism', s: 'Sharing the gospel locally', sems: 2, batch: 'Closed · Sep 2026', open: false, c: 'sky' },
    { t: 'Marriage & Family', s: 'Biblical foundations for the home', sems: 2, batch: 'Aug 2026 batch', open: true, c: 'rose' },
  ];
  return (
    <Phone>
      <AppBar title="Browse" sub="18 courses across 4 tracks" right={
        <button className="icon-btn"><Ico name="filter" size={18} /></button>
      } />

      <SectionNav active="browse" tabs={[
        { id: 'continue', label: 'Continue', icon: 'play', nav: 's-home' },
        { id: 'mine', label: 'My Learning', icon: 'bookOpen', count: 2, nav: 's-mine' },
        { id: 'browse', label: 'Browse', icon: 'grid' },
      ]} />

      <div className="px" style={{ paddingTop: 10 }}>
        <div style={{ position: 'relative' }}>
          <Ico name="search" size={16} color="var(--color-body-green)" />
          <input className="input" placeholder="Search courses, topics…" style={{ paddingLeft: 36 }} />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="search" size={16} /></span>
        </div>
        <div className="chip-row" style={{ marginTop: 10, marginBottom: 4 }}>
          <span className="chip active">All</span>
          <span className="chip">New Believer</span>
          <span className="chip">Discipleship</span>
          <span className="chip">Leadership</span>
          <span className="chip">Outreach</span>
        </div>
      </div>

      <div className="px" style={{ paddingTop: 8, paddingBottom: 80 }}>
        {courses.map((c, i) => (
          <div key={i} className="card" data-nav-to="s-course-browse" style={{ padding: 0, overflow: 'hidden', marginBottom: 10 }}>
            <div className={`cover cover--${c.c}`} style={{ aspectRatio: '16/7', borderRadius: 0 }}>
              <Ico name="bookOpen" size={36} color="var(--color-primary)" />
              <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(255,255,255,0.95)', padding: '4px 10px', borderRadius: 9999, fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 10, color: 'var(--color-primary)' }}>
                {c.sems} semesters
              </span>
              {c.open
                ? <span className="badge badge--success" style={{ position: 'absolute', top: 10, right: 10, background: '#fff' }}>Enrollment open</span>
                : <span className="badge badge--archive" style={{ position: 'absolute', top: 10, right: 10, background: '#fff' }}>Closed</span>}
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15, color: 'var(--color-primary)', marginBottom: 2 }}>{c.t}</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', marginBottom: 10 }}>{c.s}</div>
              <div className="row-flex">
                <span className="muted"><Ico name="calendar" size={11} /> {c.batch}</span>
                <div className="spacer" />
                {c.open
                  ? <Btn kind="primary" size="sm" icon="arrowRight">Request to join</Btn>
                  : <Btn kind="secondary" size="sm">View details</Btn>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <MemberStudentNav active="bible" />
    </Phone>
  );
}

// 3. Course detail — BROWSE-only mode (lessons hidden)
function ScreenStudentCourseBrowse() {
  return (
    <Phone>
      <AppBar back title="Foundations of Faith" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />
      <div style={{ paddingBottom: 100 }}>
        <div className="px">
          <div className="cover cover--lime" style={{ aspectRatio: '16/8', marginTop: 6 }}>
            <Ico name="bookOpen" size={50} color="var(--color-primary)" />
          </div>

          <div style={{ marginTop: 14 }}>
            <div className="row-flex" style={{ marginBottom: 6 }}>
              <span className="badge badge--accent">For new believers</span>
              <span className="badge badge--success">Enrollment open</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: 'var(--color-primary)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>Foundations of Faith</h1>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: 0, lineHeight: 1.55 }}>
              A 2-semester study covering salvation, prayer, scripture and the Spirit. Designed for new believers in the TCCR family.
            </p>
            <div className="row-flex" style={{ marginTop: 10, gap: 12 }}>
              <span className="muted"><Ico name="layers" size={11} /> 2 semesters</span>
              <span className="muted"><Ico name="bookOpen" size={11} /> 8 subjects</span>
              <span className="muted"><Ico name="clock" size={11} /> 4h 20m</span>
            </div>
          </div>

          <div className="card" style={{ marginTop: 14, background: 'var(--color-info-bg)', borderColor: '#BFE5F1', display: 'flex', gap: 10 }}>
            <Ico name="alertCircle" size={18} color="var(--color-info)" />
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', lineHeight: 1.5 }}>
              <b style={{ color: 'var(--color-info)' }}>Preview only.</b> Lesson content is unlocked once your batch enrollment is approved.
            </div>
          </div>
        </div>

        <SectH title="What's inside" />
        <div className="px">
          {[
            { n: 'Semester 1', sub: '4 subjects · 6 weeks', items: ['Knowing God', 'New Life in Christ', 'Prayer & Worship', 'The Word'] },
            { n: 'Semester 2', sub: '4 subjects · 6 weeks', items: ['The Holy Spirit', 'The Church', 'Sharing Christ', 'Living in Community'] },
          ].map((s, i) => (
            <div key={i} className="card" style={{ marginBottom: 10 }}>
              <div className="row-flex">
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{s.n}</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)' }}>{s.sub}</div>
                </div>
                <Ico name="chevronDown" size={16} color="var(--color-body-green)" />
              </div>
              <div style={{ marginTop: 10, paddingLeft: 4 }}>
                {s.items.map((it, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: j === s.items.length - 1 ? 'none' : '1px solid var(--color-stroke-2)' }}>
                    <Ico name="bookOpen" size={14} color="var(--color-body-green)" />
                    <span style={{ flex: 1, fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-primary)' }}>{it}</span>
                    <Ico name="lock" size={13} color="var(--color-muted)" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <SectH title="Batches" />
        <div className="px pb-bottom">
          {[
            { n: 'June 2026', start: 'Starts Jun 4', spots: '24 spots left', open: true },
            { n: 'September 2026', start: 'Starts Sep 3', spots: '36 spots left', open: true },
          ].map((b, i) => (
            <div key={i} className="card" style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--color-light-gray)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="calendar" size={20} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{b.n}</div>
                <div className="muted">{b.start} · {b.spots}</div>
              </div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          ))}
        </div>
      </div>

      <BottomBar>
        <Btn kind="secondary" full>Share</Btn>
        <Btn kind="primary" full icon="arrowRight" data-nav-to="s-batch">Request to join</Btn>
      </BottomBar>
    </Phone>
  );
}

// 4. Batch request flow (modal-style sheet)
function ScreenStudentBatchRequest() {
  return (
    <Phone>
      <AppBar back title="Request enrollment" sub="Foundations of Faith" />
      <div className="px" style={{ paddingTop: 12, paddingBottom: 100 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, color: 'var(--color-primary)', margin: '4px 0 10px' }}>Pick a batch</div>

        {[
          { n: 'June 2026 batch', dates: 'Jun 4 – Aug 27', meet: 'Tue · 7:00 PM', spots: '24 of 40 spots left', selected: true },
          { n: 'September 2026 batch', dates: 'Sep 3 – Nov 26', meet: 'Thu · 7:00 PM', spots: '36 of 40 spots left' },
        ].map((b, i) => (
          <div key={i} className="card" style={{ marginBottom: 10, border: b.selected ? '2px solid var(--color-primary)' : undefined, background: b.selected ? 'rgba(188,233,85,0.10)' : 'var(--color-surface)' }}>
            <div className="row-flex" style={{ gap: 10, marginBottom: 6 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${b.selected ? 'var(--color-primary)' : 'var(--color-stroke)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {b.selected && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)' }} />}
              </span>
              <div style={{ flex: 1, fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{b.n}</div>
              {b.selected && <span className="badge badge--accent">Selected</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, paddingLeft: 28 }}>
              <span className="muted"><Ico name="calendar" size={11} /> {b.dates}</span>
              <span className="muted"><Ico name="clock" size={11} /> {b.meet}</span>
            </div>
            <div className="muted" style={{ paddingLeft: 28, marginTop: 6 }}><Ico name="users" size={11} /> {b.spots}</div>
          </div>
        ))}

        <SectH title="Anything we should know?" />
        <Field>
          <textarea className="textarea" rows={3} placeholder="e.g. I prefer Sinhala study material, I'm joining with my spouse, etc."></textarea>
        </Field>

        <div className="card" style={{ background: 'var(--color-warning-bg)', borderColor: '#F4DCAB', display: 'flex', gap: 10 }}>
          <Ico name="alertCircle" size={18} color="var(--color-warning)" />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', lineHeight: 1.5 }}>
            Enrollment requests are reviewed by admin. You'll be notified when approved — usually within 2 days.
          </div>
        </div>
      </div>

      <BottomBar>
        <Btn kind="secondary" full data-nav-to="s-course-browse">Cancel</Btn>
        <Btn kind="primary" full icon="send" data-nav-to="s-mine">Send request</Btn>
      </BottomBar>
    </Phone>
  );
}

// 5. My Learning - In progress / Enrolled / Done
function ScreenStudentMyLearning() {
  return (
    <Phone>
      <AppBar title="My Learning" right={
        <button className="icon-btn"><Ico name="search" size={18} /></button>
      } />

      <SectionNav active="mine" tabs={[
        { id: 'continue', label: 'Continue', icon: 'play', nav: 's-home' },
        { id: 'mine', label: 'My Learning', icon: 'bookOpen', count: 2 },
        { id: 'browse', label: 'Browse', icon: 'grid', nav: 's-browse' },
      ]} />

      <div className="px" style={{ paddingTop: 6 }}>
        <div className="hero-card" style={{ marginLeft: 0, marginRight: 0, padding: 18, borderRadius: 20 }}>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 10, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>This week</div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: '#fff', margin: '0 0 4px', letterSpacing: '-0.01em' }}>3 lessons · 2h 14m</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,0.7)', margin: '0 0 14px' }}>1 lesson ahead of last week.</p>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between' }}>
            {['M','T','W','T','F','S','S'].map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: i < 3 ? 'var(--color-accent)' : i === 3 ? 'transparent' : 'rgba(255,255,255,0.06)', border: i === 3 ? '1.5px solid var(--color-accent)' : '1px solid rgba(255,255,255,0.08)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: i < 3 ? 'var(--color-primary)' : 'rgba(255,255,255,0.4)' }}>
                  {i < 3 && <Ico name="check" size={14} stroke={2.5} />}
                </span>
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 10, color: i < 3 ? '#fff' : 'rgba(255,255,255,0.4)' }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Segments segs={[
        { id: 'prog', label: 'In progress', count: 2 },
        { id: 'enr', label: 'Enrolled' },
        { id: 'done', label: 'Done' },
      ]} active="prog" />

      <div className="px" style={{ paddingBottom: 80 }}>
        {[
          { eyebrow: 'FOUNDATIONS', t: 'Foundations of Faith', meta: '12 lessons · 4.8★', students: 482, pct: 62, color: 'lime' },
          { eyebrow: 'DISCIPLESHIP', t: 'Discipleship 101', meta: '15 lessons · 4.7★', students: 318, pct: 18, color: 'mint' },
        ].map((c, i) => (
          <div key={i} className="card" data-nav-to="s-course" style={{ padding: 0, overflow: 'hidden', marginBottom: 12 }}>
            <div className={`cover cover--${c.color}`} style={{ aspectRatio: '16/6', borderRadius: 0 }}>
              <Ico name="bookOpen" size={36} color="var(--color-primary)" />
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 10, color: 'var(--color-body-green)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{c.eyebrow}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15, color: 'var(--color-primary)', marginTop: 2 }}>{c.t}</div>
              <div className="muted" style={{ marginTop: 4 }}><Ico name="layers" size={11} /> {c.meta}</div>
              <div className="row-flex" style={{ marginTop: 12, gap: 10 }}>
                <div className="progress-bar" style={{ flex: 1 }}><i style={{ width: `${c.pct}%` }} /></div>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 11, color: 'var(--color-primary)' }}>{c.pct}%</span>
                <Btn kind="accent" size="sm" icon="arrowRight" data-nav-to="s-course">Continue</Btn>
              </div>
            </div>
          </div>
        ))}
      </div>
      <MemberStudentNav active="bible" />
    </Phone>
  );
}

// 6. Course view — enrolled, with semesters (one locked by timeline)
function ScreenStudentCourseView() {
  return (
    <Phone>
      <AppBar back title="Foundations of Faith" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />

      <div className="px" style={{ paddingTop: 6, paddingBottom: 80 }}>
        <div className="card" style={{ padding: 14, background: 'var(--color-primary)', color: '#fff', border: 'none' }}>
          <div className="row-flex">
            <span className="badge badge--accent">Semester 1 · in progress</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13, color: 'var(--color-accent)' }}>62%</span>
          </div>
          <div style={{ marginTop: 8 }}>
            <div className="progress-bar" style={{ background: 'rgba(255,255,255,0.12)' }}><i style={{ width: '62%' }} /></div>
          </div>
          <div className="muted" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 8 }}>
            7 of 12 lessons done · Jun 4 – Aug 27
          </div>
        </div>

        <SectH title="Semester 1 — Foundations" action="6 subjects" />
        <div className="card" style={{ padding: 12 }}>
          {[
            { t: '1 · Knowing God', m: '3 lessons · 1h 10m', state: 'done' },
            { t: '2 · New Life in Christ', m: '3 lessons · 1h 05m', state: 'active' },
            { t: '3 · Prayer & Worship', m: '3 lessons · 1h 20m', state: 'next' },
            { t: '4 · The Word', m: '3 lessons · 45m', state: 'next' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i === 3 ? 'none' : '1px solid var(--color-stroke-2)', cursor: 'pointer' }} {...(s.state !== 'locked' ? { 'data-nav-to': 's-subject' } : {})}>
              <span style={{
                width: 28, height: 28, borderRadius: 8,
                background: s.state === 'done' ? 'var(--color-success-bg)' : s.state === 'active' ? 'var(--color-accent)' : 'var(--color-light-gray)',
                color: s.state === 'done' ? 'var(--color-success-deep)' : 'var(--color-primary)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {s.state === 'done' ? <Ico name="check" size={14} stroke={2.5} /> : s.state === 'active' ? <Ico name="play" size={12} /> : <Ico name="bookOpen" size={14} />}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 13, color: 'var(--color-primary)' }}>{s.t}</div>
                <div className="muted">{s.m}</div>
              </div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          ))}
        </div>

        <div className="sect-h" style={{ marginTop: 18 }}>
          <h2>Semester 2 — Spirit & Church</h2>
          <span className="badge badge--archive"><Ico name="lock" size={11} /> Locked</span>
        </div>
        <div className="card disabled-card" style={{ padding: 14 }}>
          <div className="row-flex" style={{ marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-light-gray)', color: 'var(--color-body-green)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ico name="lock" size={16} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Opens Sep 3, 2026</div>
              <div className="muted">Outside this semester's timeline.</div>
            </div>
          </div>
          <div className="muted">4 subjects · 12 lessons · The Holy Spirit, The Church, Sharing Christ, Living in Community.</div>
        </div>
      </div>
      <MemberStudentNav active="bible" />
    </Phone>
  );
}

// 7. Subject view (with YouTube intro + lessons list)
function ScreenStudentSubject() {
  return (
    <Phone>
      <AppBar back title="New Life in Christ" sub="Semester 1 · Subject 2" />
      <div style={{ paddingBottom: 100 }}>
        <div className="px" style={{ paddingTop: 8 }}>
          <VideoFrame progress={0} time="Subject intro · 6:14" />
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '12px 0 14px', lineHeight: 1.55 }}>
            What happens when we say yes to Christ? A short subject intro from Pastor Roshan covering the shift from old to new life.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span className="badge badge--accent">3 lessons</span>
            <span className="muted"><Ico name="clock" size={11} /> 1h 05m total</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 11, color: 'var(--color-primary)' }}>1 / 3 done</span>
          </div>
        </div>

        <div className="px">
          <div className="card" style={{ padding: 14 }}>
            {[
              { num: '1', t: 'Born again — what does it mean?', m: 'Video · 18m · attachments 2', state: 'done' },
              { num: '2', t: 'Repentance & faith', m: 'Video · 22m · attachments 1', state: 'active' },
              { num: '3', t: 'Baptism — the public step', m: 'Video · 25m · attachments 3', state: 'next' },
            ].map((l, i) => (
              <div key={i} className={`lesson-row ${l.state === 'done' ? 'done' : ''}`} data-nav-to="s-lesson">
                <span className="num">{l.state === 'done' ? <Ico name="check" size={12} stroke={3} /> : l.num}</span>
                <div className="grow">
                  <div className="t">{l.t}</div>
                  <div className="m">{l.m}</div>
                </div>
                {l.state === 'active'
                  ? <Btn kind="accent" size="sm" icon="play">Resume</Btn>
                  : l.state === 'done'
                    ? <span className="badge badge--success">Done</span>
                    : <Ico name="chevronRight" size={16} color="var(--color-body-green)" />}
              </div>
            ))}
          </div>
        </div>

        <SectH title="Subject material" />
        <div className="px">
          <div className="list-card">
            {[
              { t: 'Subject outline.pdf', s: '2 pages · 120 KB' },
              { t: 'Memory verses (NIV).pdf', s: '1 page · 64 KB' },
            ].map((a, i) => (
              <div key={i} className="row">
                <div className="ico-tile"><Ico name="fileText" size={16} /></div>
                <div className="grow"><div className="title">{a.t}</div><div className="sub">{a.s}</div></div>
                <Ico name="download" size={16} color="var(--color-body-green)" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <BottomBar>
        <Btn kind="primary" full icon="play" data-nav-to="s-lesson">Continue lesson 2</Btn>
      </BottomBar>
    </Phone>
  );
}

// 8. Lesson view (YouTube embed + attachments + mark complete)
function ScreenStudentLesson() {
  return (
    <Phone>
      <AppBar back title="Lesson 2" sub="Repentance & faith" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />
      <div style={{ paddingBottom: 100 }}>
        <div className="px" style={{ paddingTop: 8 }}>
          <VideoFrame progress={48} time="10:34 / 22:08" />

          <div className="row-flex" style={{ marginTop: 12, marginBottom: 8 }}>
            <span className="badge badge--info">Video lesson</span>
            <span className="muted">Pastor Roshan F.</span>
            <div className="spacer" />
            <span style={{ display: 'inline-flex', gap: 4, color: 'var(--color-body-green)' }}>
              <Ico name="copy" size={15} />
              <Ico name="link" size={15} />
            </span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', margin: '6px 0 6px', letterSpacing: '-0.01em' }}>Repentance & faith</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', lineHeight: 1.55, margin: 0 }}>
            The two-handed response God asks of us — turning from sin and trusting Christ. We look at Acts 2 and a couple of personal stories.
          </p>
        </div>

        <SectH title="Attachments (1)" />
        <div className="px">
          <div className="list-card">
            <div className="row">
              <div className="ico-tile"><Ico name="fileText" size={16} /></div>
              <div className="grow">
                <div className="title">Lesson 2 notes.pdf</div>
                <div className="sub">3 pages · 184 KB</div>
              </div>
              <Btn kind="secondary" size="sm" icon="download">Save</Btn>
            </div>
          </div>
        </div>

        <SectH title="Up next" />
        <div className="px">
          <div className="card" data-nav-to="s-lesson" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 56, height: 40, borderRadius: 8, background: '#000', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
              <Ico name="play" size={14} color="#FF0000" stroke={0} fill="#FF0000" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'var(--color-body-green)' }}>LESSON 3</div>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Baptism — the public step</div>
              <div className="muted">25m</div>
            </div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" size="sm" icon="arrowLeft" data-nav-to="s-subject">Prev</Btn>
        <Btn kind="primary" full icon="checkCircle" data-nav-to="s-subject">Mark as complete</Btn>
      </BottomBar>
    </Phone>
  );
}

Object.assign(window, {
  ScreenStudentBibleHome, ScreenStudentBrowse, ScreenStudentCourseBrowse,
  ScreenStudentBatchRequest, ScreenStudentMyLearning, ScreenStudentCourseView,
  ScreenStudentSubject, ScreenStudentLesson,
});

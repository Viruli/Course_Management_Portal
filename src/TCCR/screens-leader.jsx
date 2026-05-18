// screens-leader.jsx — G12 Leader / Leader cell-groups flows
// Dashboard with analytics, create cell + add members,
// "Hold the cell" → multi-section cell report form, history.

// 0. Executive dashboard — analytics for Leader / G12 Leader
function ScreenLeaderDashboard({ g12 = true }) {
  return (
    <Phone>
      <TopHero
        title={g12 ? "G12" : "Leader"}
        accent="dashboard"
        sub={g12 ? "May 2026 · 2 cells, 6 leaders under you" : "May 2026 · Care Cell, Mt Lavinia"}
        right={<>
          <span style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.06)', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '1px solid rgba(255,255,255,0.10)' }}>
            <Ico name="calendar" size={14} />
          </span>
          <Avatar initials="SW" kind="dark" />
        </>}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
          <div className="stat-tile">
            <div className="ico"><Ico name="users" size={14} /></div>
            <div className="n">{g12 ? '34' : '12'}</div>
            <div className="l">{g12 ? 'Total members' : 'Cell members'}</div>
          </div>
          <div className="stat-tile">
            <div className="ico"><Ico name="checkCircle" size={14} /></div>
            <div className="n">94<span style={{ fontSize: 14, color: 'var(--color-accent)' }}>%</span></div>
            <div className="l">Attendance · +6% mom</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
          <div className="stat-tile">
            <div className="ico"><Ico name="fileText" size={14} /></div>
            <div className="n">{g12 ? '12' : '4'}</div>
            <div className="l">Reports filed</div>
          </div>
          <div className="stat-tile">
            <div className="ico"><Ico name="star" size={14} /></div>
            <div className="n">8.4<span style={{ fontSize: 14, color: 'var(--color-accent)' }}>/10</span></div>
            <div className="l">Avg satisfaction</div>
          </div>
        </div>
      </TopHero>

      <div className="px" style={{ marginTop: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: g12 ? '1fr 1fr' : '1fr', gap: 8 }}>
          <div className="card" data-nav-to="l-create" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--color-primary)', color: '#fff', border: 'none' }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Ico name="plus" size={18} stroke={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: '#fff' }}>Create cell</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>Start a new group</div>
            </div>
          </div>
          {g12 && (
            <div className="card" data-nav-to="l-add-leader" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Ico name="userPlus" size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Add leader</div>
                <div className="muted">Promote or invite</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {g12 && (
        <>
          <SectH title="Cells under you" action={<span data-nav-to="l-home">View all</span>} />
          <div className="px">
            {[
              { name: 'Care · Mt Lavinia', leader: 'Sahan W.', att: 94, rep: '5/5', score: 8.4 },
              { name: 'G12 Youth · Dehiwala', leader: 'Tharushi J.', att: 88, rep: '4/5', score: 7.9 },
            ].map((c, i) => (
              <div key={i} className="card" style={{ padding: 12, marginBottom: 8 }}>
                <div className="row-flex" style={{ marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{c.name}</div>
                    <div className="muted">Led by {c.leader}</div>
                  </div>
                  <span className="badge badge--accent">{c.score}/10</span>
                </div>
                <div className="row-flex" style={{ gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div className="muted" style={{ marginBottom: 2 }}>Attendance · {c.att}%</div>
                    <div className="progress-bar"><i style={{ width: `${c.att}%` }} /></div>
                  </div>
                  <span className="pill" style={{ background: c.rep.startsWith('5/') ? 'rgba(61,181,95,0.15)' : 'var(--color-warning-bg)', color: c.rep.startsWith('5/') ? 'var(--color-success-deep)' : 'var(--color-warning)' }}>
                    <Ico name="fileText" size={10} /> {c.rep} reports
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <SectH title="Attendance trend" action={<span>Last 8 weeks</span>} />
      <div className="px">
        <div className="card" style={{ padding: 14 }}>
          <svg viewBox="0 0 280 90" style={{ width: '100%', height: 90 }}>
            <line x1="0" y1="75" x2="280" y2="75" stroke="var(--color-stroke)" strokeWidth="1" strokeDasharray="2 3" />
            <line x1="0" y1="50" x2="280" y2="50" stroke="var(--color-stroke)" strokeWidth="1" strokeDasharray="2 3" />
            <line x1="0" y1="25" x2="280" y2="25" stroke="var(--color-stroke)" strokeWidth="1" strokeDasharray="2 3" />
            <path d="M0 70 L40 60 L80 55 L120 38 L160 42 L200 32 L240 28 L280 22 L280 90 L0 90 Z" fill="rgba(188,233,85,0.20)" />
            <path d="M0 70 L40 60 L80 55 L120 38 L160 42 L200 32 L240 28 L280 22" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {[[0,70],[40,60],[80,55],[120,38],[160,42],[200,32],[240,28],[280,22]].map(([x,y], i) => (
              <circle key={i} cx={x} cy={y} r="3" fill="var(--color-primary)" />
            ))}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: 10, color: 'var(--color-muted)', marginTop: 4 }}>
            <span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span><span>W6</span><span>W7</span><span>W8</span>
          </div>
        </div>
      </div>

      <SectH title="Subject mix" action={<span>This month</span>} />
      <div className="px">
        <div className="card" style={{ padding: 14 }}>
          {[
            { l: 'Sunday Sermon', n: 7, pct: 70, c: 'var(--color-accent)' },
            { l: 'Bible Study',   n: 2, pct: 20, c: 'var(--color-primary)' },
            { l: 'Outreach',      n: 1, pct: 10, c: 'var(--color-info)' },
          ].map((s, i) => (
            <div key={i} style={{ marginBottom: i === 2 ? 0 : 10 }}>
              <div className="row-flex" style={{ marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'var(--color-primary)' }}>{s.l}</span>
                <div className="spacer" />
                <span className="muted">{s.n} weeks · {s.pct}%</span>
              </div>
              <div className="progress-bar"><i style={{ width: `${s.pct}%`, background: s.c }} /></div>
            </div>
          ))}
        </div>
      </div>

      {g12 && (
        <>
          <SectH title="Leader leaderboard" action={<span data-nav-to="l-add-leader"><Ico name="plus" size={11} /> Add leader</span>} />
          <div className="px">
            <div className="list-card">
              {[
                { i: 'SW', n: 'Sahan W.', cell: 'Care · Mt Lavinia', score: 8.4, rank: 1, kind: 'dark' },
                { i: 'TJ', n: 'Tharushi J.', cell: 'G12 Youth · Dehi.', score: 7.9, rank: 2, kind: 'dark' },
                { i: 'KB', n: 'Kasun B.', cell: 'Care · Moratuwa', score: 7.6, rank: 3 },
              ].map((u, i) => (
                <div key={i} className="row">
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: u.rank === 1 ? 'var(--color-accent)' : 'var(--color-light-gray)', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{u.rank}</span>
                  <Avatar initials={u.i} size="sm" kind={u.kind || 'accent'} />
                  <div className="grow">
                    <div className="title">{u.n}</div>
                    <div className="sub">{u.cell}</div>
                  </div>
                  <span className="badge badge--accent">{u.score}/10</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <SectH title="What needs your attention" />
      <div className="px pb-bottom">
        <div className="list-card">
          <div className="row" data-nav-to="l-history">
            <div className="ico-tile" style={{ background: 'var(--color-info-bg)', color: 'var(--color-info)' }}><Ico name="clock" size={16} /></div>
            <div className="grow">
              <div className="title">2 reports needed</div>
              <div className="sub">Apr 30 (no-meet) · May 7</div>
            </div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}><Ico name="alertCircle" size={16} /></div>
            <div className="grow">
              <div className="title">Anjali S. missed 2 cells</div>
              <div className="sub">Contact this week?</div>
            </div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          {g12 && (
            <div className="row" data-nav-to="l-add-leader">
              <div className="ico-tile" style={{ background: 'rgba(188,233,85,0.20)', color: 'var(--color-primary)' }}><Ico name="users" size={16} /></div>
              <div className="grow">
                <div className="title">Maya R. ready for promotion</div>
                <div className="sub">3 cells of mentorship completed</div>
              </div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          )}
        </div>
      </div>
      <LeaderNav active="home" />
    </Phone>
  );
}

// 1. Leader Cell Groups home (dashboard with analytics + their cells)
function ScreenLeaderCells() {
  return (
    <Phone>
      <AppBar back title="Cell Groups" sub="G12 Leader · Sahan W." right={
        <button className="icon-btn"><Ico name="bar" size={18} /></button>
      } />

      <SectionNav active="cells" tabs={[
        { id: 'dash', label: 'Dashboard', icon: 'bar', nav: 'l-dash' },
        { id: 'cells', label: 'My cells', icon: 'cells', count: 2 },
        { id: 'leaders', label: 'Leaders', icon: 'users', count: 6, nav: 'l-add-leader' },
      ]} />

      <div className="px" style={{ paddingTop: 6 }}>
        <div className="hero-card" style={{ marginLeft: 0, marginRight: 0, padding: 18, borderRadius: 20 }}>
          <div className="row-flex" style={{ marginBottom: 8 }}>
            <span className="badge badge--accent">This month</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>May 2026</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: '#fff', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
            2 cells · <span style={{ color: 'var(--color-accent)' }}>34 souls</span>
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,0.7)', margin: '0 0 14px' }}>
            8 meetings held · 91% average attendance.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div className="stat-tile">
              <div className="n">8</div>
              <div className="l">Cells held</div>
            </div>
            <div className="stat-tile">
              <div className="n">2</div>
              <div className="l">New visitors</div>
            </div>
            <div className="stat-tile">
              <div className="n">91%</div>
              <div className="l">Attendance</div>
            </div>
          </div>
        </div>
      </div>

      <SectH title="My cells" action={<span data-nav-to="l-create"><Ico name="plus" size={11} /> New cell</span>} />
      <div className="px">
        {[
          { name: 'Care Cell — Mt Lavinia', schedule: '12 members', kind: 'Care', last: 'Last report: May 14 · 11/12 present', color: 'mint' },
          { name: 'G12 Youth — Dehiwala', schedule: '8 members', kind: 'G12', last: 'Last report: May 9 · 7/8 present', color: 'sand' },
        ].map((c, i) => (
          <div key={i} className="card" data-nav-to="l-history" style={{ padding: 0, overflow: 'hidden', marginBottom: 10 }}>
            <div className={`cover cover--${c.color}`} style={{ aspectRatio: '16/5', borderRadius: 0 }}>
              <Ico name="cells" size={32} color="var(--color-primary)" />
            </div>
            <div style={{ padding: 12 }}>
              <div className="row-flex" style={{ marginBottom: 4 }}>
                <span className="pill">{c.kind}</span>
                <div className="spacer" />
                <button className="icon-btn" style={{ width: 30, height: 30 }}><Ico name="moreH" size={16} /></button>
              </div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{c.name}</div>
              <div className="muted" style={{ marginTop: 2 }}>{c.schedule}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, padding: '8px 10px', background: 'var(--color-light-gray)', borderRadius: 10 }}>
                <Ico name="checkCircle" size={14} color="var(--color-success-deep)" />
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)' }}>{c.last}</span>
              </div>
              <Btn kind="secondary" full size="sm" icon="arrowRight" data-nav-to="l-history" style={{ marginTop: 10 }}>Open cell</Btn>
            </div>
          </div>
        ))}
      </div>

      <SectH title="Other cells" action={<span className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Ico name="eye" size={11} /> View only</span>} />
      <div className="px" style={{ paddingBottom: 80 }}>
        {[
          { name: 'Outreach — Ratmalana N.', leader: 'Tharushi J.', members: 15, kind: 'Outreach', color: 'sky' },
          { name: "Children's Cell — Angulana", leader: 'Anjali S.', members: 22, kind: 'Children', color: 'rose' },
          { name: 'Care Cell — Moratuwa', leader: 'Kasun B.', members: 9, kind: 'Care', color: 'purple' },
          { name: 'G12 Couples — Mt Lavinia', leader: 'Nimal A.', members: 6, kind: 'G12', color: 'lime' },
        ].map((c, i) => (
          <div key={i} className="card" data-nav-to="l-view-only" style={{ padding: 0, overflow: 'hidden', marginBottom: 10 }}>
            <div className={`cover cover--${c.color}`} style={{ aspectRatio: '16/4', borderRadius: 0 }}>
              <Ico name="cells" size={26} color="var(--color-primary)" />
              <span style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(21,42,36,0.85)', color: '#fff', padding: '3px 8px', borderRadius: 9999, fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Ico name="eye" size={10} /> View
              </span>
            </div>
            <div style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-flex" style={{ marginBottom: 4 }}>
                  <span className="pill">{c.kind}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{c.name}</div>
                <div className="muted" style={{ marginTop: 2 }}>Led by {c.leader} <span className="dot-sep" /> {c.members} members</div>
              </div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          </div>
        ))}

        <SectH title="Attendance trend" action={<span data-nav-to="l-add-leader"><Ico name="plus" size={11} /> Add leader</span>} />
        <div className="card">
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600 }}>Last 8 weeks</div>
          <svg viewBox="0 0 280 80" style={{ width: '100%', height: 80 }}>
            <path d="M0 60 L40 55 L80 50 L120 40 L160 45 L200 35 L240 30 L280 25" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 60 L40 55 L80 50 L120 40 L160 45 L200 35 L240 30 L280 25 L280 80 L0 80 Z" fill="rgba(188,233,85,0.15)" />
            {[0,40,80,120,160,200,240,280].map((x, i) => (
              <circle key={i} cx={x} cy={[60,55,50,40,45,35,30,25][i]} r="3" fill="var(--color-primary)" />
            ))}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-body)', fontSize: 10, color: 'var(--color-muted)', marginTop: 4 }}>
            <span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span><span>W6</span><span>W7</span><span>W8</span>
          </div>
        </div>
      </div>
      <LeaderNav active="cells" />
    </Phone>
  );
}

// 2. Edit cell group — form
function ScreenLeaderEditCell() {
  return (
    <Phone>
      <AppBar back title="Edit cell" sub="Care Cell — Mt Lavinia" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }} data-nav-to="l-history">Cancel</span>
      } />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 110 }}>
        <Field label="Cell name">
          <input className="input" defaultValue="Care Cell — Mt Lavinia" />
        </Field>

        <div className="field-row">
          <Field label="Cell type">
            <select className="select" defaultValue="Care">
              <option>Care</option>
              <option>G12</option>
              <option>Children</option>
              <option>Outreach</option>
            </select>
          </Field>
          <Field label="Language">
            <select className="select" defaultValue="English">
              <option>English</option>
              <option>සිංහල</option>
              <option>தமிழ்</option>
            </select>
          </Field>
        </div>

        <Field label="Description (optional)" hint="What this cell is about. Shown to members.">
          <textarea className="textarea" rows={3} defaultValue="A care cell meeting in Mt Lavinia, serving families and young couples in the area."></textarea>
        </Field>

        <Field label="Cell leader">
          <div className="card" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10, border: '1.5px solid var(--color-stroke)' }}>
            <Avatar initials="SW" kind="dark" size="md" />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Sahan Wijeratne</div>
              <div className="muted">You</div>
            </div>
            <Ico name="chevronDown" size={16} color="var(--color-body-green)" />
          </div>
        </Field>

        <Field label="Reports to (G12 leader)">
          <select className="select" defaultValue="Pastor Roshan F."><option>Pastor Roshan F.</option><option>Tharushi J.</option></select>
        </Field>

        <SectH title="Danger zone" />
        <div className="card" style={{ background: 'var(--color-error-bg)', borderColor: '#F3C7C7' }}>
          <div className="row-flex">
            <Ico name="alertCircle" size={18} color="var(--color-error-deep)" />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-error-deep)' }}>Delete cell</div>
              <div className="muted" style={{ color: 'var(--color-error-deep)' }}>Members keep their accounts; reports stay archived.</div>
            </div>
            <Btn kind="danger" size="sm">Delete</Btn>
          </div>
        </div>
      </div>

      <BottomBar>
        <Btn kind="secondary" full data-nav-to="l-history">Cancel</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="l-history">Save changes</Btn>
      </BottomBar>
    </Phone>
  );
}

// 2b. Add members to a cell — search registered + free-type
function ScreenLeaderAddMembers() {
  const [query, setQuery] = React.useState('mar');
  const [added, setAdded] = React.useState([
    { i: 'AN', name: 'Anjali Nimal', email: 'a.nimal@gmail.com', kind: 'registered' },
  ]);
  const allMembers = [
    { i: 'MR', name: 'Maya Rodrigo', email: 'maya@gmail.com', cell: 'Not in a cell' },
    { i: 'MS', name: 'Maritha Silva', email: 'maritha@gmail.com', cell: 'Care · Moratuwa' },
    { i: 'MD', name: 'Marvin De Silva', email: 'marvin@gmail.com', cell: 'Not in a cell' },
  ];
  const q = query.trim().toLowerCase();
  const matches = q ? allMembers.filter(m => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)) : [];
  const exactMatch = matches.find(m => m.name.toLowerCase() === q);
  const showFreeType = q && !exactMatch;

  return (
    <Phone>
      <AppBar back title="Add members" sub="Care Cell — Mt Lavinia" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }} data-nav-to="l-history">Cancel</span>
      } />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 110 }}>
        <div style={{ position: 'relative', marginBottom: 8 }}>
          <input
            className="input"
            placeholder="Search by name or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 38 }}
          />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}>
            <Ico name="search" size={16} />
          </span>
          {query && (
            <span onClick={() => setQuery('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 24, height: 24, borderRadius: '50%', background: 'var(--color-light-gray)', color: 'var(--color-body-green)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Ico name="x" size={12} stroke={2.5} />
            </span>
          )}
        </div>
        <div className="muted" style={{ marginBottom: 8, lineHeight: 1.4 }}>
          Start typing. Pick a registered TCCR member from the list, or save the typed name to add someone who isn't on TCCR yet.
        </div>

        {q && matches.length > 0 && (
          <>
            <div className="muted" style={{ marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>
              <Ico name="users" size={10} /> Registered members · {matches.length} match{matches.length === 1 ? '' : 'es'}
            </div>
            {matches.map((m, i) => {
              const isAdded = added.find(a => a.email === m.email);
              return (
                <div key={i} className="card" style={{ marginBottom: 6, padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar initials={m.i} size="md" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{m.name}</div>
                    <div className="muted">{m.email} <span className="dot-sep" /> {m.cell}</div>
                  </div>
                  {isAdded
                    ? <span className="badge badge--success"><Ico name="check" size={10} stroke={3} /> Added</span>
                    : <Btn kind="secondary" size="sm" icon="plus" onClick={() => setAdded([...added, { ...m, kind: 'registered' }])}>Add</Btn>}
                </div>
              );
            })}
          </>
        )}

        {showFreeType && (
          <>
            <div className="muted" style={{ margin: '12px 0 6px', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>
              <Ico name="userPlus" size={10} /> Not on TCCR yet?
            </div>
            <div className="card" style={{ padding: 12, background: 'rgba(188,233,85,0.10)', borderColor: 'rgba(188,233,85,0.35)', borderStyle: 'dashed' }}>
              <div className="row-flex" style={{ gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ico name="userPlus" size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>
                    Save "<span style={{ color: 'var(--color-primary)' }}>{query}</span>" as a guest
                  </div>
                  <div className="muted">They'll appear in your cell. Invite them to TCCR later.</div>
                </div>
                <Btn kind="primary" size="sm" icon="check" onClick={() => { setAdded([...added, { i: query.slice(0, 2).toUpperCase(), name: query, email: '—', kind: 'guest' }]); setQuery(''); }}>Save</Btn>
              </div>
            </div>
          </>
        )}

        {!q && added.length === 0 && (
          <div className="empty-state" style={{ marginTop: 18 }}>
            <span className="ring"><Ico name="users" size={26} /></span>
            <h3>Pick or invite</h3>
            <p>Search a name above. Pick a registered member or save a typed name as a guest.</p>
          </div>
        )}

        {added.length > 0 && (
          <>
            <SectH title={`To be added (${added.length})`} />
            {added.map((m, i) => (
              <div key={i} className="check-row">
                <Avatar initials={m.i} size="sm" kind={m.kind === 'guest' ? 'ghost' : 'accent'} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{m.name}</div>
                  <div className="muted">{m.kind === 'guest' ? 'Guest · not on TCCR yet' : m.email}</div>
                </div>
                {m.kind === 'guest' && <span className="pill" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}>Guest</span>}
                <span className="x-btn" onClick={() => setAdded(added.filter((_, j) => j !== i))}><Ico name="x" size={13} stroke={2.5} /></span>
              </div>
            ))}
          </>
        )}
      </div>

      <BottomBar>
        <Btn kind="secondary" full data-nav-to="l-history">Cancel</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="l-history">
          Add {added.length} member{added.length === 1 ? '' : 's'}
        </Btn>
      </BottomBar>
    </Phone>
  );
}

// 3. Create cell group — multi-step form
function ScreenLeaderCreateCell() {
  return (
    <Phone>
      <AppBar back title="New cell group" />

      <div className="px" style={{ paddingTop: 14, paddingBottom: 100 }}>
        <Field label="Cell name">
          <input className="input" placeholder="e.g. Care Cell — Mt Lavinia" defaultValue="Care Cell — Mt Lavinia" />
        </Field>

        <Field label="Meeting date" hint="Defaults to today. The day this cell meets.">
          <div style={{ position: 'relative' }}>
            <input className="input" defaultValue="Sat, May 16, 2026" style={{ paddingRight: 36 }} />
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="calendar" size={16} /></span>
          </div>
        </Field>

        <SectH title="Members (4)" action={<span data-nav-to="l-add-members"><Ico name="plus" size={11} /> Add</span>} />
        <div style={{ marginTop: -4 }}>
          {[
            { i: 'TJ', name: 'Tharushi Jayawardena', sub: 'TCCR member' },
            { i: 'SK', name: 'Sithuru Kawinda', sub: 'TCCR member' },
            { i: 'AN', name: 'Anjali Silva', sub: 'TCCR member' },
            { i: 'MR', name: 'Maya R.', sub: 'Guest · not on TCCR yet' },
          ].map((m, i) => (
            <div key={i} className="check-row">
              <Avatar initials={m.i} size="sm" kind={i === 3 ? 'ghost' : 'accent'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{m.name}</div>
                <div className="muted">{m.sub}</div>
              </div>
              <span className="x-btn"><Ico name="x" size={14} stroke={2.5} /></span>
            </div>
          ))}
          <div className="check-row" data-nav-to="l-add-members" style={{ background: 'var(--color-light-gray)', border: '1.5px dashed var(--color-stroke)', justifyContent: 'center', color: 'var(--color-body-green)', fontWeight: 600 }}>
            <Ico name="plus" size={14} /> Add another
          </div>
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full data-nav-to="l-home">Cancel</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="l-history">Create cell</Btn>
      </BottomBar>
    </Phone>
  );
}

// 4. Cell Report form (all 16 fields)
function ScreenLeaderReportForm() {
  const [met, setMet] = React.useState(true);
  const [present, setPresent] = React.useState(true);
  const [where, setWhere] = React.useState("Pastor Roshan's home, Mt Lavinia");
  const Pick = ({ value, onChange, options }) => (
    <div className="choice-group">
      {options.map((o, i) => (
        <div key={i} className={`choice ${value === o ? 'active' : ''}`} onClick={() => onChange(o)}>{o}</div>
      ))}
    </div>
  );
  return (
    <Phone>
      <AppBar back title="Cell report" sub={met ? "Care Cell — Mt Lavinia · today" : "No-meet report · Mt Lavinia · today"} right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 6px' }}>Save draft</span>
      } />

      <div className="px" style={{ paddingTop: 10, paddingBottom: 100 }}>
        {met && (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, background: 'rgba(188,233,85,0.10)', borderColor: 'rgba(188,233,85,0.30)' }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Ico name="zap" size={14} /></span>
            <div className="muted" style={{ flex: 1 }}>Most fields are pre-filled from the live cell. Review and submit — under 2 minutes.</div>
          </div>
        )}

        {/* Section A — basics */}
        <div className="form-block">
          <div className="form-h"><span className="num-badge">A</span> About this meeting</div>
          <Field label="Name (auto)">
            <input className="input input--locked" defaultValue="Sahan Wijeratne" readOnly />
          </Field>
          <Field label="Date the cell was held" hint="Defaults to today — change if you're filing late.">
            <div style={{ position: 'relative' }}>
              <input className="input" defaultValue="Sat, May 16, 2026" style={{ paddingRight: 36 }} />
              <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="calendar" size={16} /></span>
            </div>
          </Field>
          <Field label="Did your cell meet?">
            <Pick value={met ? 'Yes' : 'No'} options={['Yes', 'No']} onChange={(v) => setMet(v === 'Yes')} />
          </Field>
          {met && <>
            <Field label="Were you present?">
              <Pick value={present ? 'Yes' : 'No'} options={['Yes', 'No']} onChange={(v) => setPresent(v === 'Yes')} />
            </Field>
            {!present && (
              <Field label="Who conducted the cell?" hint="Type their name — they don't need a TCCR account.">
                <input className="input" placeholder="e.g. Tharushi Jayawardena" autoFocus />
              </Field>
            )}
          </>}
        </div>

        {!met && (
          <div className="form-block" style={{ borderColor: 'rgba(217,119,6,0.30)', background: 'rgba(217,119,6,0.04)' }}>
            <div className="form-h"><span className="num-badge" style={{ background: 'var(--color-warning)', color: '#fff' }}>!</span> Why didn't it meet?</div>
            <Field>
              <textarea className="textarea" rows={4} placeholder="e.g. Public holiday, leader unavailable, host's family event…" defaultValue="Public holiday — Vesak. Rescheduled to next Wednesday."></textarea>
            </Field>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'var(--color-light-gray)', borderRadius: 10, marginTop: 6 }}>
              <Ico name="checkCircle" size={14} color="var(--color-success-deep)" />
              <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)' }}>That's all we need — submit and we'll log this as a no-meet week.</span>
            </div>
          </div>
        )}

        {met && <>
          {/* Section B — when/where */}
          <div className="form-block">
            <div className="form-h"><span className="num-badge">B</span> When & where</div>
            <Field label="Where was the cell held?">
              <select className="select" value={where} onChange={(e) => setWhere(e.target.value)}>
                <option>Pastor Roshan's home, Mt Lavinia</option>
                <option>Church · Hall 1</option>
                <option>Church · Hall 2</option>
                <option>Tharushi J.'s home</option>
                <option>Other</option>
              </select>
            </Field>
            {where === 'Other' && (
              <Field label="Add the place" hint="Optional — only if it's a one-off location.">
                <input className="input" placeholder="e.g. Park bench at Mt Lavinia beach" autoFocus />
              </Field>
            )}
            <div className="field-row">
              <Field label="Started"><input className="input" defaultValue="7:00 PM" /></Field>
              <Field label="Ended"><input className="input" defaultValue="8:42 PM" /></Field>
            </div>
            <Field label="Language">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <div className="choice active">English</div>
                <div className="choice" style={{ fontFamily: 'Iskoola Pota, "Noto Sans Sinhala", sans-serif' }}>සිංහල</div>
                <div className="choice" style={{ fontFamily: '"Noto Sans Tamil", sans-serif' }}>தமிழ்</div>
              </div>
            </Field>
          </div>

          {/* Section C — subject + type */}
          <div className="form-block">
            <div className="form-h"><span className="num-badge">C</span> What was discussed</div>
            <Field label="Subject discussed">
              <Pick value="Sunday Sermon" options={['Sunday Sermon', 'Other']} onChange={() => {}} />
            </Field>
            <Field label="Cell type">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {['G12', 'Care', 'Children', 'Outreach'].map((t, i) => (
                  <div key={i} className={`choice ${t === 'Care' ? 'active' : ''}`} style={{ flex: 1 }}>{t}</div>
                ))}
              </div>
            </Field>
            <Field label="Related main G12 leader">
              <div className="card" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10, border: '1.5px solid var(--color-stroke)' }}>
                <Avatar initials="RF" kind="dark" size="md" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Pastor Roshan F.</div>
                  <div className="muted">Your G12 line</div>
                </div>
                <Ico name="chevronDown" size={16} color="var(--color-body-green)" />
              </div>
            </Field>
          </div>

          {/* Section D — participants */}
          <div className="form-block">
            <div className="form-h"><span className="num-badge">D</span> Who came</div>
            <div className="row-flex" style={{ marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-success-deep)' }}>
                <Ico name="checkCircle" size={12} stroke={2.5} /> Present · 4
              </span>
              <div className="spacer" />
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-error-deep)' }}>
                <Ico name="x" size={12} stroke={2.5} /> Absent · 1
              </span>
            </div>
            {['Tharushi Jayawardena', 'Sithuru Kawinda', 'Ruwan Perera', 'Maya R. (visitor)'].map((n, i) => (
              <div key={i} className="check-row">
                <span style={{ width: 18, height: 18, borderRadius: 4, background: 'var(--color-success-bg)', color: 'var(--color-success-deep)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ico name="check" size={12} stroke={3} />
                </span>
                <span style={{ flex: 1, fontSize: 13 }}>{n}</span>
                <span className="x-btn" title="Move to absent"><Ico name="x" size={13} stroke={2.5} /></span>
              </div>
            ))}
            <div className="check-row" style={{ background: 'var(--color-light-gray)', border: '1.5px dashed var(--color-stroke)', justifyContent: 'center', color: 'var(--color-body-green)', fontWeight: 600 }}>
              <Ico name="plus" size={14} /> Add new participant
            </div>

            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'var(--color-primary)', margin: '12px 0 6px' }}>
              Absent (1)
            </div>
            <div className="check-row" style={{ background: 'var(--color-error-bg)', borderColor: '#F3C7C7' }}>
              <span style={{ width: 18, height: 18, borderRadius: 4, background: '#fff', color: 'var(--color-error)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1.5px solid var(--color-error)' }}>
                <Ico name="x" size={11} stroke={3} />
              </span>
              <span style={{ flex: 1, fontSize: 13 }}>Anjali Silva</span>
              <span className="x-btn" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-deep)' }} title="Move back to present"><Ico name="check" size={13} stroke={2.5} /></span>
            </div>

            <Field label="Did you contact absentees?" hint="Required if anyone was absent.">
              <Pick value="Yes" options={['Yes', 'Not yet']} onChange={() => {}} />
            </Field>

            {/* Visitors — typeable name chips */}
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12, color: 'var(--color-primary)', margin: '14px 0 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Ico name="userPlus" size={12} color="var(--color-body-green)" /> Visitors
              <span className="muted" style={{ fontWeight: 400, marginLeft: 4 }}>— people not in your cell yet</span>
            </div>
            {['Maya Rodrigo', 'Pradeep De Silva'].map((v, i) => (
              <div key={i} className="check-row" style={{ background: 'rgba(188,233,85,0.12)', borderColor: 'rgba(188,233,85,0.40)' }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ico name="userPlus" size={11} />
                </span>
                <span style={{ flex: 1, fontSize: 13 }}>{v}</span>
                <span className="x-btn"><Ico name="x" size={13} stroke={2.5} /></span>
              </div>
            ))}
            <div style={{ position: 'relative', marginTop: 4 }}>
              <input className="input" placeholder="Type a visitor's name and press +" style={{ paddingLeft: 36, paddingRight: 44 }} />
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="plus" size={14} /></span>
              <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 30, height: 30, borderRadius: 9999, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Ico name="check" size={14} stroke={3} /></span>
            </div>

            <Field label="Children present (count)" hint="Just a head count — names not needed." style={{ marginTop: 14 }}>
              <input className="input" defaultValue="0" inputMode="numeric" style={{ maxWidth: 120 }} />
            </Field>
          </div>

          {/* Section E — wrap-up */}
          <div className="form-block">
            <div className="form-h"><span className="num-badge">E</span> Wrap-up</div>
            <Field label="How satisfied were you?">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'linear-gradient(90deg, var(--color-error) 0%, var(--color-warning) 50%, var(--color-success) 100%)', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '78%', top: '50%', transform: 'translate(-50%, -50%)', width: 18, height: 18, borderRadius: '50%', background: '#fff', border: '3px solid var(--color-primary)' }} />
                </div>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: 'var(--color-primary)' }}>8</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)' }}>/10</span>
              </div>
            </Field>
            <Field label="Additional info">
              <textarea className="textarea" rows={3} defaultValue="Strong worship time. Maya R. is opening up — pray for follow-up next week."></textarea>
            </Field>
          </div>
        </>}
      </div>
      <BottomBar>
        <Btn kind="secondary" full>Save draft</Btn>
        <Btn kind="primary" full icon="send" data-nav-to="l-history">{met ? 'Submit report' : 'Submit no-meet report'}</Btn>
      </BottomBar>
    </Phone>
  );
}

// 5. Cell detail — opens when you tap a cell from the dashboard
function ScreenLeaderReportHistory() {
  const [tab, setTab] = React.useState('reports');
  const meetings = [
    { d: 'Wed, May 14, 2026', m: '11/12 present', sat: 8, subject: 'Sunday Sermon · Romans 8' },
    { d: 'Wed, May  7, 2026', m: '10/12 present', sat: 9, subject: 'Sunday Sermon · Psalm 23' },
    { d: 'Wed, Apr 30, 2026', m: '12/12 present', sat: 9, subject: 'Other · Marriage' },
    { d: 'Wed, Apr 16, 2026', m: '9/12 present',  sat: 7, subject: 'Sunday Sermon · Matt. 5' },
    { d: 'Wed, Apr  9, 2026', m: '11/12 present', sat: 8, subject: 'Sunday Sermon · John 14' },
  ];
  return (
    <Phone>
      <AppBar back title="Care Cell — Mt Lavinia" sub="Care · 12 members" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />

      <div className="px" style={{ paddingTop: 12 }}>
        <div className="cover cover--mint" style={{ aspectRatio: '16/6', marginBottom: 12 }}>
          <Ico name="cells" size={40} color="var(--color-primary)" />
        </div>

        {/* Primary actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          <Btn kind="secondary" size="sm" icon="edit" data-nav-to="l-edit">Edit cell</Btn>
          <Btn kind="secondary" size="sm" icon="userPlus" data-nav-to="l-add-members">Add members</Btn>
        </div>
        <Btn kind="primary" full icon="fileText" data-nav-to="l-report">Fill cell report</Btn>
      </div>

      <SectionNav active={tab} onChange={setTab} tabs={[
        { id: 'reports', label: 'Reports', icon: 'fileText', count: meetings.length },
        { id: 'members', label: 'Members', icon: 'users', count: 12 },
      ]} />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 90 }}>
        {tab === 'reports' && meetings.map((r, i) => (
          <div key={i} className="card" data-nav-to="l-report-view" style={{ marginBottom: 8, padding: 14 }}>
            <div className="row-flex" style={{ marginBottom: 6 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10,
                  background: 'var(--color-success-bg)',
                  color: 'var(--color-success-deep)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Ico name="checkCircle" size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{r.d}</div>
                <div className="muted">{r.m}</div>
              </div>
              <span className="badge badge--accent">{r.sat}/10</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 50 }}>
              <Ico name="bookOpen" size={11} color="var(--color-body-green)" />
              <span className="muted">{r.subject}</span>
              <Ico name="chevronRight" size={14} color="var(--color-body-green)" style={{ marginLeft: 'auto' }} />
            </div>
          </div>
        ))}

        {tab === 'members' && (
          <div className="list-card">
            {[
              { i: 'SW', name: 'Sahan Wijeratne (you)', role: 'Cell leader', dark: true },
              { i: 'TJ', name: 'Tharushi Jayawardena', role: 'Member' },
              { i: 'SK', name: 'Sithuru Kawinda', role: 'Member' },
              { i: 'AN', name: 'Anjali Silva', role: 'Member' },
              { i: 'RP', name: 'Ruwan Perera', role: 'Member' },
              { i: 'KB', name: 'Kasun Bandara', role: 'Member' },
              { i: 'MR', name: 'Maya Rodrigo', role: 'Member · joined May 2', new: true },
            ].map((m, i) => (
              <div key={i} className="row">
                <Avatar initials={m.i} kind={m.dark ? 'dark' : 'ghost'} size="md" />
                <div className="grow">
                  <div className="title">{m.name}</div>
                  <div className="sub">{m.role}</div>
                </div>
                {m.dark && <span className="pill" style={{ background: 'rgba(188,233,85,0.20)' }}><Ico name="shieldCheck" size={10} /> Leader</span>}
                {m.new && <span className="badge badge--accent">New</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      <LeaderNav active="cells" />
    </Phone>
  );
}

// 5c. View-only cell detail (for cells other leaders run)
function ScreenLeaderCellViewOnly() {
  return (
    <Phone>
      <AppBar back title="Outreach — Ratmalana N." sub="Outreach · 15 members" right={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: 'var(--color-light-gray)', color: 'var(--color-body-green)', borderRadius: 9999, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 11 }}>
          <Ico name="eye" size={11} /> View only
        </span>
      } />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 80 }}>
        <div className="cover cover--sky" style={{ aspectRatio: '16/6', marginBottom: 14 }}>
          <Ico name="cells" size={40} color="var(--color-primary)" />
        </div>

        <div className="card" style={{ padding: 14, marginBottom: 12 }}>
          <div className="row-flex">
            <Avatar initials="TJ" size="md" kind="dark" />
            <div style={{ flex: 1 }}>
              <div className="muted" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>Cell leader</div>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Tharushi Jayawardena</div>
            </div>
            <span className="pill">Outreach</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div className="stat-light"><div className="n">15</div><div className="l">Members</div></div>
          <div className="stat-light"><div className="n">12</div><div className="l">Reports</div></div>
          <div className="stat-light"><div className="n">88%</div><div className="l">Attendance</div></div>
        </div>

        <div className="muted" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>
          <Ico name="users" size={10} /> Members (15)
        </div>
        <div className="list-card">
          {[
            { i: 'TJ', name: 'Tharushi Jayawardena', role: 'Cell leader', dark: true },
            { i: 'CM', name: 'Chamara M.', role: 'Member' },
            { i: 'DP', name: 'Dimuthu Pieris', role: 'Member' },
            { i: 'SH', name: 'Shanika H.', role: 'Member' },
            { i: 'NK', name: 'Nilantha K.', role: 'Member' },
            { i: 'AM', name: 'Anuradha Munasinghe', role: 'Member' },
          ].map((m, i) => (
            <div key={i} className="row">
              <Avatar initials={m.i} kind={m.dark ? 'dark' : 'ghost'} size="md" />
              <div className="grow">
                <div className="title">{m.name}</div>
                <div className="sub">{m.role}</div>
              </div>
              {m.dark && <span className="pill" style={{ background: 'rgba(188,233,85,0.20)' }}><Ico name="shieldCheck" size={10} /> Leader</span>}
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 14, background: 'var(--color-light-gray)', borderColor: 'transparent', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Ico name="lock" size={16} color="var(--color-body-green)" />
          <div className="muted" style={{ flex: 1, lineHeight: 1.45 }}>
            You can see this cell because you're a leader. Editing and reports are scoped to its own leader.
          </div>
        </div>
      </div>
      <LeaderNav active="cells" />
    </Phone>
  );
}

// 5b. Read-only report view (opened from a submitted meeting)
function ScreenLeaderReportView() {
  return (
    <Phone>
      <AppBar back title="Cell report" sub="Care · Wed, May 14, 2026" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />
      <div className="px" style={{ paddingTop: 10, paddingBottom: 100 }}>
        <div className="card" style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', padding: 16 }}>
          <div className="row-flex" style={{ marginBottom: 8 }}>
            <span className="badge badge--accent">Submitted</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>#R-0142</span>
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: '#fff' }}>10/12 present</div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>7:00 PM – 8:30 PM · 1h 30m · Pastor Roshan's home</div>
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div className="stat-tile" style={{ background: 'rgba(255,255,255,0.06)' }}><div className="n">10</div><div className="l">Present</div></div>
            <div className="stat-tile" style={{ background: 'rgba(255,255,255,0.06)' }}><div className="n">2</div><div className="l">Absent</div></div>
            <div className="stat-tile" style={{ background: 'rgba(255,255,255,0.06)' }}><div className="n">9/10</div><div className="l">Satisfaction</div></div>
          </div>
        </div>

        <SectH title="Subject" />
        <div className="card">
          <div className="row-flex" style={{ marginBottom: 4 }}>
            <span className="pill">Sunday Sermon</span>
            <span className="pill">Care</span>
          </div>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)', marginTop: 6 }}>Psalm 23</div>
          <div className="muted" style={{ marginTop: 2 }}>Discussed in English · led by Sahan W.</div>
        </div>

        <SectH title="Participants (10)" />
        <div className="list-card">
          {[
            { i: 'TJ', n: 'Tharushi Jayawardena' },
            { i: 'SK', n: 'Sithuru Kawinda' },
            { i: 'RP', n: 'Ruwan Perera' },
            { i: 'MR', n: 'Maya R. (visitor)' },
          ].map((m, i) => (
            <div key={i} className="row">
              <Avatar initials={m.i} size="sm" />
              <div className="grow"><div className="title">{m.n}</div></div>
              <span className="badge badge--success"><Ico name="check" size={10} stroke={3} /> Present</span>
            </div>
          ))}
        </div>

        <SectH title="Absent (2)" />
        <div className="list-card">
          {[
            { i: 'AN', n: 'Anjali Silva', contacted: true },
            { i: 'KB', n: 'Kasun B.', contacted: false },
          ].map((m, i) => (
            <div key={i} className="row">
              <Avatar initials={m.i} size="sm" kind="ghost" />
              <div className="grow"><div className="title">{m.n}</div></div>
              {m.contacted
                ? <span className="badge badge--success"><Ico name="check" size={10} stroke={3} /> Contacted</span>
                : <span className="badge badge--warning"><Ico name="clock" size={10} /> Not yet</span>}
            </div>
          ))}
        </div>

        <SectH title="Notes" />
        <div className="card">
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-primary)', lineHeight: 1.55 }}>
            Strong worship time. Maya R. is opening up — pray for follow-up next week. Visitors: 1. Children: 0.
          </div>
        </div>

        <div className="card" style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Ico name="clock" size={14} color="var(--color-body-green)" />
          <span className="muted">Filed by Sahan W. on May 14, 9:14 PM</span>
        </div>
      </div>
    </Phone>
  );
}

// 6. G12 — Add/Promote a Leader or G12 Leader (promote existing member OR create new)
function ScreenG12AddLeader() {
  const [mode, setMode] = React.useState('promote');
  const [q, setQ] = React.useState('');
  const [selectedId, setSelectedId] = React.useState(null);
  const directory = [
    { id: 'as', i: 'AS', name: 'Anjali Silva', email: 'anjali@gmail.com', cell: 'Care · Mt Lavinia' },
    { id: 'ab', i: 'AB', name: 'Anjali B.', email: 'anjali.b@gmail.com', cell: 'Outreach · Ratmalana N.' },
    { id: 'an', i: 'AN', name: 'Anjali Nimal', email: 'a.nimal@gmail.com', cell: '—' },
    { id: 'mr', i: 'MR', name: 'Maya Rodrigo', email: 'maya@gmail.com', cell: 'Care · Mt Lavinia' },
    { id: 'pd', i: 'PD', name: 'Pradeep De Silva', email: 'pradeep@gmail.com', cell: 'G12 Youth · Dehiwala' },
    { id: 'kb', i: 'KB', name: 'Kavindi B.', email: 'kavindi@gmail.com', cell: '—' },
    { id: 'rp', i: 'RP', name: 'Ruwan Perera', email: 'ruwan@gmail.com', cell: 'Care · Mt Lavinia' },
  ];
  const matches = q.trim()
    ? directory.filter(d => d.name.toLowerCase().includes(q.toLowerCase()) || d.email.toLowerCase().includes(q.toLowerCase()))
    : directory;
  return (
    <Phone>
      <AppBar back title="Add a leader" sub="G12 oversight" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }} data-nav-to="l-home">Cancel</span>
      } />

      <div className="px" style={{ paddingTop: 10 }}>
        <div className="segments" style={{ margin: 0 }}>
          <div className={`seg ${mode === 'promote' ? 'active' : ''}`} onClick={() => setMode('promote')}>
            <Ico name="users" size={13} /> Promote member
          </div>
          <div className={`seg ${mode === 'create' ? 'active' : ''}`} onClick={() => setMode('create')}>
            <Ico name="plus" size={13} /> Create new
          </div>
        </div>
      </div>

      <div className="px" style={{ paddingTop: 12, paddingBottom: 110 }}>
        {mode === 'promote' && <>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <input className="input" placeholder="Search members by name or email…" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 38 }} autoFocus />
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="search" size={16} /></span>
            {q && <span onClick={() => setQ('')} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)', cursor: 'pointer' }}><Ico name="x" size={14} /></span>}
          </div>

          <div className="muted" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>
            <Ico name="users" size={10} /> {matches.length} {q.trim() ? 'match' : 'member'}{matches.length === 1 ? '' : 'es'}
          </div>

          {/* Tight list-style search results */}
          <div className="list-card" style={{ marginBottom: 12 }}>
            {matches.length === 0 && (
              <div className="row" style={{ justifyContent: 'center', color: 'var(--color-body-green)', padding: '18px 12px' }}>
                <Ico name="search" size={14} /> No members match "{q.trim()}"
              </div>
            )}
            {matches.map((m, i) => {
              const isSelected = selectedId === m.id;
              return (
                <div key={i} className="row"
                  onClick={() => setSelectedId(isSelected ? null : m.id)}
                  style={{ background: isSelected ? 'rgba(188,233,85,0.18)' : undefined, cursor: 'pointer' }}>
                  <Avatar initials={m.i} size="md" />
                  <div className="grow">
                    <div className="title">{m.name}</div>
                    <div className="sub">{m.email} <span className="dot-sep" /> {m.cell}</div>
                  </div>
                  {isSelected
                    ? <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="check" size={12} stroke={3} /></span>
                    : <Ico name="plus" size={14} color="var(--color-body-green)" />}
                </div>
              );
            })}
          </div>
        </>}

        {mode === 'create' && <>
          <div className="field-row">
            <Field label="First name"><input className="input" placeholder="Maya" /></Field>
            <Field label="Last name"><input className="input" placeholder="Rodrigo" /></Field>
          </div>
          <Field label="Email" hint="Invite goes to this address."><input className="input" placeholder="maya@example.com" /></Field>
          <Field label="Phone (optional)"><input className="input" placeholder="+94 77 123 4567" /></Field>
        </>}

        <SectH title="Role" />
        {[
          { t: 'G12 Leader', s: 'Can oversee leaders + create cell groups.', ico: 'shieldCheck' },
          { t: 'Leader', s: 'Can run one cell + file its reports.', ico: 'flag', active: true },
        ].map((r, i) => (
          <div key={i} className="card" style={{ marginBottom: 8, padding: 12, border: r.active ? '2px solid var(--color-primary)' : undefined, background: r.active ? 'rgba(188,233,85,0.10)' : undefined }}>
            <div className="row-flex">
              <span style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${r.active ? 'var(--color-primary)' : 'var(--color-stroke)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {r.active && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)' }} />}
              </span>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: r.active ? 'var(--color-accent)' : 'var(--color-light-gray)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ico name={r.ico} size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{r.t}</div>
                <div className="muted" style={{ marginTop: 2 }}>{r.s}</div>
              </div>
            </div>
          </div>
        ))}

        <Field label="Assign to cell (optional)" hint="They become this cell's leader.">
          <select className="select" defaultValue="—"><option>—</option><option>Care · Mt Lavinia</option><option>G12 Youth · Dehiwala</option></select>
        </Field>

        <Field label="Note (optional)">
          <textarea className="textarea" rows={3} placeholder="Why are you adding them?"></textarea>
        </Field>
      </div>

      <BottomBar>
        <Btn kind="secondary" full data-nav-to="l-home">Cancel</Btn>
        <Btn kind="primary" full icon={mode === 'promote' ? 'shieldCheck' : 'send'} data-nav-to="l-home">
          {mode === 'promote' ? 'Promote to Leader' : 'Send invite'}
        </Btn>
      </BottomBar>
    </Phone>
  );
}

Object.assign(window, {
  ScreenLeaderDashboard,
  ScreenLeaderCells, ScreenLeaderCreateCell, ScreenLeaderEditCell, ScreenLeaderAddMembers,
  ScreenLeaderReportForm, ScreenLeaderReportHistory, ScreenLeaderCellViewOnly,
  ScreenLeaderReportView, ScreenG12AddLeader,
});

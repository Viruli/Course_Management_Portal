// screens-member.jsx — Member-role screens
// Member is the entry role after sign-up. Can browse cells (most disabled),
// view their own cell, and request to become a student in Bible School.

// 1. Member home (welcome, quick links, announcements)
function ScreenMemberHome() {
  return (
    <Phone>
      <TopHero
        title="Welcome,"
        accent="Ruwan."
        sub="Your TCCR home — what's happening this week."
        right={<>
          <span className="notif-bell" style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.06)', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '1px solid rgba(255,255,255,0.10)' }}>
            <Ico name="bell" size={16} />
            <span className="dot" style={{ borderColor: '#152A24' }} />
          </span>
          <Avatar initials="RP" />
        </>}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
          <div className="stat-tile">
            <div className="ico"><Ico name="cells" size={14} /></div>
            <div className="n">1</div>
            <div className="l">Cell group you're in</div>
          </div>
          <div className="stat-tile">
            <div className="ico"><Ico name="bookOpen" size={14} /></div>
            <div className="n">—</div>
            <div className="l">Not a student yet</div>
          </div>
        </div>
      </TopHero>

      <SectH title="Quick actions" />
      <div className="px pb-bottom">
        <div className="list-card">
          <div className="row" data-nav-to="m-empty">
            <div className="ico-tile"><Ico name="graduation" size={18} /></div>
            <div className="grow"><div className="title">Become a student</div><div className="sub">Request to join Bible School</div></div>
            <Ico name="chevronRight" size={18} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="m-cells">
            <div className="ico-tile"><Ico name="cells" size={18} /></div>
            <div className="grow"><div className="title">Browse cell groups</div><div className="sub">See all cell groups</div></div>
            <Ico name="chevronRight" size={18} color="var(--color-body-green)" />
          </div>
        </div>
      </div>

      <MemberStudentNav active="home" />
    </Phone>
  );
}

// 2. Cell Groups list — Member (most disabled, only 1 active)
function ScreenMemberCells() {
  const cells = [
    { name: "Care Cell — Mt Lavinia", leader: "Pastor Roshan F.", meeting: "Wed · 7:00 PM", members: 12, kind: 'Care', member: true, color: 'mint' },
    { name: "G12 Youth — Dehiwala", leader: "Sahan Wijeratne", meeting: "Fri · 6:30 PM", members: 8, kind: 'G12', color: 'sand' },
    { name: "Outreach — Ratmalana N.", leader: "Tharushi J.", meeting: "Sat · 5:00 PM", members: 15, kind: 'Outreach', color: 'sky' },
    { name: "Children's Cell — Angulana", leader: "Anjali S.", meeting: "Sun · 10:00 AM", members: 22, kind: 'Children', color: 'rose' },
    { name: "Care Cell — Moratuwa", leader: "Kasun B.", meeting: "Thu · 7:30 PM", members: 9, kind: 'Care', color: 'purple' },
  ];
  return (
    <Phone>
      <AppBar back title="Cell Groups" sub="5 total · you're in 1" right={
        <button className="icon-btn"><Ico name="search" size={18} /></button>
      } />

      <SectionNav active="all" tabs={[
        { id: 'all', label: 'All', icon: 'grid' },
        { id: 'mine', label: 'Mine', icon: 'cells', count: 1 },
      ]} />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 80 }}>
        {cells.map((c, i) => {
          const isMine = c.member;
          return (
            <div key={i} className="card" {...(isMine ? { 'data-nav-to': 'm-cell' } : {})} style={{ marginBottom: 10, padding: 0, overflow: 'hidden', opacity: isMine ? 1 : 0.7 }}>
              <div className={`cover cover--${c.color}`} style={{ aspectRatio: '16/6', borderRadius: 0 }}>
                <Ico name="cells" size={36} color="var(--color-primary)" />
              </div>
              <div style={{ padding: 14 }}>
                <div className="row-flex" style={{ marginBottom: 6 }}>
                  <span className="pill">{c.kind}</span>
                  {isMine && <span className="badge badge--accent"><Ico name="check" size={10} stroke={3} /> You're in</span>}
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 15, color: 'var(--color-primary)', marginBottom: 4 }}>{c.name}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)' }}>
                  Led by {c.leader} <span className="dot-sep" /> {c.meeting}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 10, gap: 10 }}>
                  <div style={{ display: 'flex' }}>
                    {['SK','RP','AN'].map((x, j) => (
                      <span key={j} className="avatar avatar--sm" style={{ marginLeft: j === 0 ? 0 : -6, border: '2px solid #fff', background: j === 0 ? 'var(--color-accent)' : 'var(--color-light-gray)', color: 'var(--color-primary)' }}>{x}</span>
                    ))}
                  </div>
                  <span className="muted">{c.members} members</span>
                  <div className="spacer" />
                  {isMine
                    ? <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
                    : <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Ico name="lock" size={11} /> View only</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <MemberStudentNav active="cells" />
    </Phone>
  );
}

// 3. Cell detail — member's own cell, single Members view (no reports)
function ScreenMemberCellDetail() {
  return (
    <Phone>
      <AppBar back title="Care Cell — Mt Lavinia" sub="Care · 12 members" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 80 }}>
        <div className="cover cover--mint" style={{ aspectRatio: '16/6', marginBottom: 14 }}>
          <Ico name="cells" size={40} color="var(--color-primary)" />
        </div>

        <div className="muted" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, fontWeight: 600 }}>
          <Ico name="users" size={10} /> Members (12)
        </div>
        <div className="list-card">
          {[
            { i: 'RF', name: 'Pastor Roshan F.', role: 'Cell leader', dark: true },
            { i: 'TJ', name: 'Tharushi Jayawardena', role: 'Member' },
            { i: 'SK', name: 'Sithuru Kawinda', role: 'Member' },
            { i: 'AN', name: 'Anjali Silva', role: 'Member' },
            { i: 'KB', name: 'Kasun Bandara', role: 'Member' },
            { i: 'RP', name: 'Ruwan Perera (you)', role: 'Member' },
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
      </div>

      <MemberStudentNav active="cells" />
    </Phone>
  );
}

// 3b. (removed: public cell view) — members can no longer request to join cells via the system

// 4. Bible School — empty member view, "Become a student" CTA
function ScreenMemberBibleEmpty() {
  return (
    <Phone>
      <AppBar back title="Bible School" right={
        <button className="icon-btn"><Ico name="search" size={18} /></button>
      } />

      <div className="px" style={{ paddingTop: 8, paddingBottom: 80 }}>
        <div className="hero-card" style={{ marginLeft: 0, marginRight: 0, padding: 18, borderRadius: 20 }}>
          <div className="row-flex" style={{ marginBottom: 8 }}>
            <span className="badge badge--accent">Membership</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: '#fff', margin: '0 0 6px', letterSpacing: '-0.01em' }}>
            Become a <span style={{ color: 'var(--color-accent)' }}>student.</span>
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: '0 0 14px', lineHeight: 1.5 }}>
            Request student status to enroll in Bible School courses, watch lessons and download study material.
          </p>
          <Btn kind="accent" icon="arrowRight" data-nav-to="m-pending">Request student status</Btn>
        </div>

        <SectH title="What you'll get" />
        <div className="list-card">
          {[
            { ico: 'bookOpen', t: 'Structured courses', s: 'Semesters, subjects and lessons' },
            { ico: 'videoPlay', t: 'Video lessons', s: 'Watch on the go' },
            { ico: 'paperclip', t: 'Study material', s: 'Download attachments per lesson' },
            { ico: 'award', t: 'Completion certificates', s: 'Earn when a course is done' },
          ].map((it, i) => (
            <div key={i} className="row">
              <div className="ico-tile"><Ico name={it.ico} size={18} /></div>
              <div className="grow"><div className="title">{it.t}</div><div className="sub">{it.s}</div></div>
            </div>
          ))}
        </div>

        <SectH title="Featured courses" action="See all" />
        <div className="px" style={{ paddingLeft: 0, paddingRight: 0 }}>
          {[
            { t: 'Foundations of Faith', s: '2 semesters · for new believers', c: 'lime' },
            { t: 'Discipleship 101', s: '3 semesters · G12 track', c: 'sand' },
          ].map((c, i) => (
            <div key={i} className="card disabled-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 10 }}>
              <div className={`cover cover--${c.c}`} style={{ aspectRatio: '16/6', borderRadius: 0 }}>
                <Ico name="bookOpen" size={32} color="var(--color-primary)" />
              </div>
              <div style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{c.t}</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', marginTop: 2 }}>{c.s}</div>
                </div>
                <Ico name="lock" size={16} color="var(--color-body-green)" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <MemberStudentNav active="bible" />
      <Fab icon="graduation" label="Become a student" data-nav-to="m-pending" />
    </Phone>
  );
}

// 5. Bible School — student-request pending
function ScreenMemberBiblePending() {
  return (
    <Phone>
      <AppBar back title="Bible School" />
      <div className="px" style={{ paddingTop: 18, paddingBottom: 80 }}>
        <div className="card" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--color-warning-bg)', color: 'var(--color-warning)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
            <Ico name="clock" size={32} />
          </div>
          <div className="badge badge--warning" style={{ marginBottom: 12 }}><Ico name="clock" size={11} /> Pending review</div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', margin: '0 0 8px' }}>Your request is in.</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 18px', lineHeight: 1.55 }}>
            Admin will review your student request shortly. You'll be notified the moment access is granted.
          </p>
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '8px 14px', background: 'var(--color-light-gray)', borderRadius: 9999, fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)' }}>
            <Ico name="calendar" size={12} /> Submitted 16 May, 8:51 AM
          </div>
        </div>

        <SectH title="What happens next" />
        <div className="list-card">
          {[
            { ico: 'clock', t: 'Admin reviews your request', s: 'Usually within 24 hours' },
            { ico: 'bell',  t: "You'll get a notification", s: 'Email & in-app' },
            { ico: 'bookOpen', t: 'Browse and request to enroll', s: 'Pick a course and a batch' },
          ].map((it, i) => (
            <div key={i} className="row">
              <div className="ico-tile" style={{ background: i === 0 ? 'rgba(188,233,85,0.30)' : 'var(--color-light-gray)' }}>
                <Ico name={it.ico} size={18} color={i === 0 ? 'var(--color-primary)' : undefined} />
              </div>
              <div className="grow"><div className="title">{it.t}</div><div className="sub">{it.s}</div></div>
              {i === 0 && <Badge kind="accent">Now</Badge>}
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 14, background: 'var(--color-info-bg)', borderColor: '#BFE5F1', display: 'flex', gap: 10 }}>
          <Ico name="alertCircle" size={18} color="var(--color-info)" />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', lineHeight: 1.5 }}>
            While you wait, you can still <b style={{ color: 'var(--color-primary)' }}>browse courses</b> and view what each one covers.
          </div>
        </div>
      </div>
      <MemberStudentNav active="bible" />
    </Phone>
  );
}

Object.assign(window, {
  ScreenMemberHome, ScreenMemberCells, ScreenMemberCellDetail,
  ScreenMemberBibleEmpty, ScreenMemberBiblePending,
});

// screens-admin.jsx — Admin / Super Admin screens
// Home dashboard, approvals queue (student req + enrolments), courses,
// course authoring, users (promote), and Super Admin: manage admins, audit log

// 1. Admin home — platform health
function ScreenAdminHome() {
  return (
    <Phone>
      <TopHero
        title="Platform"
        accent="health"
        sub="2 student requests · 4 enrolments waiting."
        right={<>
          <span className="notif-bell" style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.06)', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '1px solid rgba(255,255,255,0.10)' }}>
            <Ico name="bell" size={16} />
            <span className="dot" style={{ borderColor: '#152A24' }} />
          </span>
          <Avatar initials="AS" />
        </>}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 14 }}>
          <div className="stat-tile"><div className="ico"><Ico name="list" size={14} /></div><div className="n">6</div><div className="l">Approvals queued</div></div>
          <div className="stat-tile"><div className="ico"><Ico name="users" size={14} /></div><div className="n">312</div><div className="l">Members</div></div>
          <div className="stat-tile"><div className="ico"><Ico name="bookOpen" size={14} /></div><div className="n">18</div><div className="l">Live courses</div></div>
        </div>
      </TopHero>

      <SectH title="Needs your attention" />
      <div className="px">
        <div className="card" data-nav-to="a-approv" style={{ background: 'var(--color-accent)', border: 'none', display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="graduation" size={20} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>2 student requests</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-primary)' }}>Members asking to join Bible School</div>
          </div>
          <Btn kind="primary" size="sm" icon="arrowRight" data-nav-to="a-approv">Review</Btn>
        </div>
        <div className="card" data-nav-to="a-approv" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--color-light-gray)', color: 'var(--color-primary)' , display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="list" size={20} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>4 enrolment requests</div>
            <div className="muted">Foundations · June batch</div>
          </div>
          <Ico name="chevronRight" size={18} color="var(--color-body-green)" />
        </div>
      </div>

      <div className="sect-h" style={{ marginTop: 20 }}>
        <h2>This week</h2>
        <span className="muted">vs last week</span>
      </div>
      <div className="px">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="stat-light" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div className="ico"><Ico name="users" size={14} /></div>
              <span className="trend"><Ico name="trendingUp" size={12} stroke={2.5} /> +8%</span>
            </div>
            <div className="n">312</div>
            <div className="l">Active members</div>
          </div>
          <div className="stat-light" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div className="ico"><Ico name="cells" size={14} /></div>
              <span className="trend"><Ico name="trendingUp" size={12} stroke={2.5} /> +2</span>
            </div>
            <div className="n">21</div>
            <div className="l">Active cells</div>
          </div>
          <div className="stat-light" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div className="ico"><Ico name="checkCircle" size={14} /></div>
              <span className="trend"><Ico name="trendingUp" size={12} stroke={2.5} /> +12%</span>
            </div>
            <div className="n">3.4k</div>
            <div className="l">Lessons done</div>
          </div>
          <div className="stat-light" style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div className="ico"><Ico name="history" size={14} /></div>
              <span className="trend" style={{ color: 'var(--color-warning)' }}><Ico name="alertCircle" size={12} /> 12</span>
            </div>
            <div className="n">47</div>
            <div className="l">Events today</div>
          </div>
        </div>
      </div>

      <SectH title="Latest activity" action="Open log" />
      <div className="px pb-bottom">
        <div className="list-card">
          {[
            { i: 'checkCircle', c: 'rgba(61,181,95,0.15)', cc: 'var(--color-success-deep)', t: 'Approved enrolment', s: 'Ruwan P. → Foundations · June', w: '2 min ago' },
            { i: 'users', c: 'var(--color-light-gray)', cc: 'var(--color-primary)', t: 'New member signed up', s: 'Maya R. · auto-approved', w: '12 min ago' },
            { i: 'bookOpen', c: 'rgba(8,145,178,0.15)', cc: 'var(--color-info)', t: 'Course published', s: 'Discipleship 101 by Tharushi J.', w: '1 h ago' },
            { i: 'alertCircle', c: 'rgba(217,119,6,0.15)', cc: 'var(--color-warning)', t: '12 failed sign-ins', s: 'Single IP (Colombo) · rate-limited', w: '2 h ago' },
          ].map((a, i) => (
            <div key={i} className="row">
              <div className="ico-tile" style={{ background: a.c, color: a.cc }}><Ico name={a.i} size={16} /></div>
              <div className="grow">
                <div className="title">{a.t}</div>
                <div className="sub">{a.s}</div>
              </div>
              <span className="muted">{a.w}</span>
            </div>
          ))}
        </div>
      </div>
      <AdminNav active="home" badges={{ appr: '6' }} />
    </Phone>
  );
}

// 2. Approvals queue — Student requests + Enrolments tabs
function ScreenAdminApprovals() {
  const [tab, setTab] = React.useState('stu');
  return (
    <Phone>
      <AppBar back title="Approvals" sub="2 student · 4 enrolment" right={
        <button className="icon-btn"><Ico name="filter" size={18} /></button>
      } />

      <Segments segs={[
        { id: 'stu', label: 'Student req.', count: 2 },
        { id: 'enr', label: 'Enrolments', count: 4 },
      ]} active={tab} onChange={setTab} />

      <div className="px" style={{ paddingBottom: 80 }}>
        {tab === 'stu' && <>
          <div className="row-flex" style={{ marginBottom: 10 }}>
            <span className="muted"><Ico name="graduation" size={11} /> Become a student</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Ico name="check" size={13} stroke={2.5} /> Approve all
            </span>
          </div>

          {[
            { i: 'MR', name: 'Maya Rodrigo', email: 'maya@gmail.com', joined: 'Member since May 2', sub: 'Mt Lavinia · Care' },
            { i: 'PD', name: 'Pradeep De Silva', email: 'pradeep@gmail.com', joined: 'Member since Apr 28', sub: 'Dehiwala · G12 Youth' },
          ].map((r, i) => (
            <div key={i} className="card" style={{ marginBottom: 10, padding: 14 }}>
              <div className="row-flex" style={{ gap: 12, marginBottom: 10 }}>
                <Avatar initials={r.i} size="lg" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{r.name}</div>
                  <div className="muted" style={{ wordBreak: 'break-all' }}>{r.email}</div>
                  <div className="row-flex" style={{ marginTop: 4, gap: 6 }}>
                    <span className="pill">{r.joined}</span>
                    <span className="pill" style={{ background: 'rgba(188,233,85,0.20)', color: 'var(--color-primary)' }}>{r.sub}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Btn kind="secondary" size="sm" icon="x">Reject</Btn>
                <Btn kind="primary" size="sm" icon="check">Approve</Btn>
              </div>
            </div>
          ))}
        </>}

        {tab === 'enr' && <>
          <div className="row-flex" style={{ marginBottom: 10 }}>
            <span className="muted"><Ico name="bookOpen" size={11} /> Course enrolments</span>
            <div className="spacer" />
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Ico name="check" size={13} stroke={2.5} /> Approve all
            </span>
          </div>

          {[
            { i: 'RP', name: 'Ruwan Perera', course: 'Foundations of Faith', batch: 'June 2026 batch', when: 'Asked 2 h ago' },
            { i: 'TS', name: 'Tharaka Senanayake', course: 'Discipleship 101', batch: 'June 2026 batch', when: 'Asked 6 h ago' },
            { i: 'NJ', name: 'Nimal Jayasinghe', course: 'Foundations of Faith', batch: 'June 2026 batch', when: 'Asked yesterday' },
            { i: 'KB', name: 'Kavindi B.', course: 'Leadership · G12', batch: 'July 2026 batch', when: 'Asked 2 d ago' },
          ].map((r, i) => (
            <div key={i} className="card" style={{ marginBottom: 10, padding: 14 }}>
              <div className="row-flex" style={{ gap: 12, marginBottom: 10 }}>
                <Avatar initials={r.i} size="md" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{r.name}</div>
                  <div className="muted">{r.when}</div>
                </div>
                <Badge kind="warning">Pending</Badge>
              </div>
              <div style={{ padding: 10, background: 'var(--color-light-gray)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="bookOpen" size={16} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-primary)' }}>{r.course}</div>
                  <div className="muted">{r.batch}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                <Btn kind="secondary" size="sm" icon="x">Reject</Btn>
                <Btn kind="primary" size="sm" icon="check">Approve</Btn>
              </div>
            </div>
          ))}
        </>}
      </div>
      <AdminNav active="appr" badges={{ appr: '6' }} />
    </Phone>
  );
}

// 3. Courses list (admin)
function ScreenAdminCourses() {
  const courses = [
    { t: 'Foundations of Faith', s: 'New believer track', sems: 2, students: 482, state: 'Live' },
    { t: 'Discipleship 101', s: 'Walking with Jesus', sems: 3, students: 318, state: 'Live' },
    { t: 'Leadership Track — G12', s: 'For aspiring cell leaders', sems: 4, students: 56, state: 'Live' },
    { t: 'Outreach & Evangelism', s: 'Sharing the gospel locally', sems: 2, students: 0, state: 'Draft' },
    { t: 'Marriage & Family', s: 'Biblical foundations', sems: 2, students: 124, state: 'Live' },
  ];
  return (
    <Phone>
      <AppBar title="Courses" sub="18 published · 3 drafts" right={
        <button className="icon-btn" data-nav-to="a-course-new"><Ico name="plus" size={18} /></button>
      } />
      <SubTabs tabs={[{ id: 'pub', label: 'Published · 18' }, { id: 'dr', label: 'Drafts · 3' }, { id: 'ar', label: 'Archived' }]} active="pub" />

      <div className="px" style={{ paddingTop: 12, paddingBottom: 80 }}>
        {courses.map((c, i) => (
          <div key={i} className="card" data-nav-to="a-course" style={{ marginBottom: 10, padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Ico name="bookOpen" size={20} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{c.t}</div>
              <div className="muted">{c.s}</div>
              <div className="row-flex" style={{ marginTop: 4, gap: 8 }}>
                <span className="muted"><Ico name="layers" size={11} /> {c.sems} semesters</span>
                <span className="muted"><Ico name="users" size={11} /> {c.students}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <span className={`badge badge--${c.state === 'Live' ? 'success' : 'archive'}`}>{c.state}</span>
              <span style={{ color: 'var(--color-body-green)' }}><Ico name="more" size={16} /></span>
            </div>
          </div>
        ))}
      </div>
      <AdminNav active="crs" badges={{ appr: '6' }} />
    </Phone>
  );
}

// 3b. Course detail (admin) — lifecycle actions
function ScreenAdminCourseDetail() {
  return (
    <Phone>
      <AppBar back title="Foundations of Faith" sub="Course detail" right={
        <button className="icon-btn"><Ico name="more" size={18} /></button>
      } />
      <div className="px" style={{ paddingTop: 8, paddingBottom: 110 }}>
        <div className="cover cover--lime" style={{ aspectRatio: '16/7' }}>
          <Ico name="bookOpen" size={44} color="var(--color-primary)" />
        </div>

        <div className="row-flex" style={{ margin: '12px 0 6px', gap: 6 }}>
          <span className="badge badge--success"><Ico name="check" size={10} stroke={3} /> Published</span>
          <span className="pill">New believer track</span>
          <span className="pill">v3</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: 'var(--color-primary)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>Foundations of Faith</h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: 0, lineHeight: 1.55 }}>
          A 2-semester study covering salvation, prayer, scripture and the Spirit. Designed for new believers in the TCCR family.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, margin: '14px 0' }}>
          <div className="stat-light"><div className="n">482</div><div className="l">Students</div></div>
          <div className="stat-light"><div className="n">2</div><div className="l">Batches</div></div>
          <div className="stat-light"><div className="n">3.4k</div><div className="l">Lessons done</div></div>
        </div>

        <SectH title="Course lifecycle" />
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 14 }}>
            {['Draft', 'Published', 'Archived'].map((s, i) => {
              const isActive = s === 'Published';
              const isDone = i === 0;
              return (
                <React.Fragment key={i}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                    <span style={{ width: 28, height: 28, borderRadius: '50%',
                        background: isActive ? 'var(--color-accent)' : isDone ? 'var(--color-primary)' : 'var(--color-light-gray)',
                        color: isActive ? 'var(--color-primary)' : isDone ? 'var(--color-accent)' : 'var(--color-body-green)',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 11 }}>
                      {isDone ? <Ico name="check" size={13} stroke={3} /> : i + 1}
                    </span>
                    <span style={{ fontFamily: 'var(--font-body)', fontWeight: isActive ? 700 : 500, fontSize: 11, color: isActive ? 'var(--color-primary)' : 'var(--color-body-green)', marginTop: 4 }}>{s}</span>
                  </div>
                  {i < 2 && <span style={{ height: 2, flex: 0.5, background: i === 0 ? 'var(--color-primary)' : 'var(--color-stroke)', marginBottom: 18 }} />}
                </React.Fragment>
              );
            })}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Btn kind="secondary" size="sm" icon="edit" data-nav-to="a-edit">Edit</Btn>
            <Btn kind="secondary" size="sm" icon="eye">Preview as student</Btn>
            <Btn kind="secondary" size="sm" icon="lock">Unpublish</Btn>
            <Btn kind="secondary" size="sm" icon="layers">Archive</Btn>
          </div>
          <div className="muted" style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Ico name="clock" size={11} /> Published Feb 14, 2026 · last edit 3 d ago by Tharushi J.
          </div>
        </div>

        <SectH title="Batches (2)" action={<span data-nav-to="a-edit">Manage</span>} />
        <div className="card" style={{ padding: 12, marginBottom: 8 }}>
          <div className="row-flex"><span className="badge badge--archive">Closed</span><div className="spacer" /><span className="muted">482 enrolled</span></div>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)', marginTop: 6 }}>March 2026 batch</div>
          <div className="muted">Mar 5 – Aug 27</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <div className="row-flex"><span className="badge badge--success">Open · 24 left</span><div className="spacer" /><span className="muted">16/40 enrolled</span></div>
          <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)', marginTop: 6 }}>June 2026 batch</div>
          <div className="muted">Jun 4 – Aug 27</div>
        </div>

        <SectH title="Curriculum" action={<span data-nav-to="a-edit">Edit</span>} />
        <div className="card" style={{ padding: 12 }}>
          {[
            { t: 'Semester 1 — Foundations', m: '4 subjects · 12 lessons', state: 'open' },
            { t: 'Semester 2 — Spirit & Church', m: 'Opens Sep 3, 2026', state: 'locked' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i === 1 ? 'none' : '1px solid var(--color-stroke-2)' }}>
              <div className="ico-tile" style={{ background: s.state === 'open' ? 'rgba(188,233,85,0.20)' : 'var(--color-light-gray)' }}>
                <Ico name={s.state === 'open' ? 'bookOpen' : 'lock'} size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{s.t}</div>
                <div className="muted">{s.m}</div>
              </div>
              <Ico name="chevronRight" size={14} color="var(--color-body-green)" />
            </div>
          ))}
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full icon="edit" data-nav-to="a-edit">Edit</Btn>
        <Btn kind="danger" full icon="trash">Delete</Btn>
      </BottomBar>
    </Phone>
  );
}

// 3c. Create new course (from +)
function ScreenAdminCourseCreate() {
  return (
    <Phone>
      <AppBar back title="New course" sub="Step 1 of 3" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }} data-nav-to="a-courses">Cancel</span>
      } />

      <div className="px" style={{ paddingTop: 8 }}>
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          <span style={{ flex: 1, height: 4, background: 'var(--color-accent)', borderRadius: 2 }} />
          <span style={{ flex: 1, height: 4, background: 'var(--color-stroke)', borderRadius: 2 }} />
          <span style={{ flex: 1, height: 4, background: 'var(--color-stroke)', borderRadius: 2 }} />
        </div>
      </div>

      <div className="px" style={{ paddingBottom: 110 }}>
        <div className="form-block">
          <div className="form-h"><span className="num-badge">1</span> Course basics</div>
          <Field label="Title">
            <input className="input" placeholder="e.g. Foundations of Faith" />
          </Field>
          <Field label="Short description" hint="One sentence. Shown on course cards.">
            <textarea className="textarea" rows={3} placeholder="What does this course cover, and who is it for?"></textarea>
          </Field>
          <Field label="Track">
            <select className="select" defaultValue="New Believer">
              <option>New Believer</option>
              <option>Discipleship</option>
              <option>Leadership</option>
              <option>Outreach</option>
            </select>
          </Field>
          <Field label="Cover image">
            <div className="cover cover--lime" style={{ aspectRatio: '16/8', border: '1.5px dashed var(--color-stroke)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--color-body-green)' }}>
                <Ico name="upload" size={24} />
                <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 12 }}>Tap to upload</span>
              </div>
            </div>
          </Field>
        </div>

        <div className="form-block" style={{ opacity: 0.5 }}>
          <div className="form-h"><span className="num-badge">2</span> Batches & timelines</div>
          <div className="muted">Add at least one batch in the next step.</div>
        </div>
        <div className="form-block" style={{ opacity: 0.5 }}>
          <div className="form-h"><span className="num-badge">3</span> Curriculum</div>
          <div className="muted">Add semesters, subjects and lessons in step 3.</div>
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full data-nav-to="a-courses">Cancel</Btn>
        <Btn kind="primary" full icon="arrowRight" data-nav-to="a-edit">Continue</Btn>
      </BottomBar>
    </Phone>
  );
}

// 4. Edit course — basics + batches + curriculum tree with timelines
function ScreenAdminCourseEdit() {
  return (
    <Phone>
      <AppBar back title="Edit course" sub="Foundations of Faith" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }}>Save draft</span>
      } />

      <div className="px" style={{ paddingTop: 10, paddingBottom: 100 }}>

        <div className="form-block">
          <div className="form-h"><span className="num-badge">1</span> Course basics</div>
          <Field label="Title">
            <input className="input" defaultValue="Foundations of Faith" />
          </Field>
          <Field label="Short description">
            <textarea className="textarea" rows={3} defaultValue="A 2-semester study covering salvation, prayer, scripture and the Spirit. Designed for new believers in the TCCR family."></textarea>
          </Field>
          <Field label="Cover image">
            <div className="cover cover--lime" style={{ aspectRatio: '16/8' }}>
              <Ico name="bookOpen" size={32} color="var(--color-primary)" />
              <span style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(255,255,255,0.95)', padding: '4px 10px', borderRadius: 9999, fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 11, color: 'var(--color-primary)', display: 'inline-flex', gap: 4 }}><Ico name="camera" size={11} /> Replace</span>
            </div>
          </Field>
        </div>

        <div className="form-block">
          <div className="form-h"><span className="num-badge">2</span> Batches & timelines</div>

          <div className="card" style={{ padding: 12, marginBottom: 8 }}>
            <div className="row-flex">
              <span className="pill" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-deep)' }}>Live · 482 enrolled</span>
              <div className="spacer" />
              <Ico name="edit" size={14} color="var(--color-body-green)" />
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)', marginTop: 6 }}>March 2026 batch</div>
            <div className="muted">Mar 5 – Aug 27 · Closed</div>
          </div>

          <div className="card" style={{ padding: 12, marginBottom: 8 }}>
            <div className="row-flex">
              <span className="pill" style={{ background: 'rgba(188,233,85,0.20)', color: 'var(--color-primary)' }}>Enrolment open · 24 left</span>
              <div className="spacer" />
              <Ico name="edit" size={14} color="var(--color-body-green)" />
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)', marginTop: 6 }}>June 2026 batch</div>
            <div className="muted">Jun 4 – Aug 27 · 16/40 enrolled</div>
          </div>

          <button className="btn btn--secondary btn--sm btn--full" style={{ borderStyle: 'dashed', marginTop: 4 }}>
            <Ico name="plus" size={14} /> Add a batch
          </button>
        </div>

        <div className="form-block">
          <div className="form-h" style={{ marginBottom: 4 }}><span className="num-badge">3</span> Curriculum</div>
          <div className="muted" style={{ marginBottom: 10 }}>2 semesters · 8 subjects · 24 lessons</div>

          <div className="card" style={{ padding: 12, marginBottom: 8 }}>
            <div className="row-flex" style={{ marginBottom: 6 }}>
              <Ico name="chevronDown" size={14} color="var(--color-body-green)" />
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Semester 1 — Foundations</span>
              <div className="spacer" />
              <span className="badge badge--accent">Open</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 22 }}>
              <Ico name="calendar" size={11} color="var(--color-body-green)" />
              <span className="muted">Jun 4 – Jul 30, 2026</span>
            </div>
            <div style={{ paddingLeft: 22, marginTop: 10 }}>
              {['Knowing God', 'New Life in Christ', 'Prayer & Worship', 'The Word'].map((s, i) => (
                <div key={i} data-nav-to="a-lesson" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i === 3 ? 'none' : '1px solid var(--color-stroke-2)' }}>
                  <Ico name="bookOpen" size={13} color="var(--color-body-green)" />
                  <span style={{ flex: 1, fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-primary)' }}>{s}</span>
                  <span className="muted">3 lessons</span>
                  <Ico name="chevronRight" size={13} color="var(--color-body-green)" />
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 12, marginBottom: 8 }}>
            <div className="row-flex">
              <Ico name="chevronRight" size={14} color="var(--color-body-green)" />
              <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Semester 2 — Spirit & Church</span>
              <div className="spacer" />
              <span className="badge badge--archive"><Ico name="lock" size={11} /> Locked</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, paddingLeft: 22 }}>
              <Ico name="calendar" size={11} color="var(--color-body-green)" />
              <span className="muted">Opens Sep 3, 2026</span>
            </div>
          </div>

          <button className="btn btn--secondary btn--sm btn--full" style={{ borderStyle: 'dashed', marginTop: 4 }}>
            <Ico name="plus" size={14} /> Add semester
          </button>
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full>Save draft</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="a-courses">Update</Btn>
      </BottomBar>
    </Phone>
  );
}

// 5. Add lesson (with YouTube URL + attachments)
function ScreenAdminAddLesson() {
  return (
    <Phone>
      <AppBar back title="New lesson" sub="Knowing God · Semester 1" />
      <div className="px" style={{ paddingTop: 12, paddingBottom: 100 }}>

        <Field label="Lesson title">
          <input className="input" defaultValue="Who is God? — His character" />
        </Field>

        <Field label="Description">
          <textarea className="textarea" rows={3} defaultValue="An introduction to God's character — holy, just, loving, and merciful. We anchor each in scripture."></textarea>
        </Field>

        <Field label="YouTube URL" hint="We'll embed and validate.">
          <input className="input" defaultValue="https://youtu.be/dQw4w9WgXcQ" />
        </Field>

        <Field label="Preview">
          <VideoFrame progress={0} time="Preview · 18:42" />
        </Field>

        <SectH title="Attachments (2)" action="+ Add" />
        <div className="list-card">
          {[
            { t: 'Lesson notes.pdf', s: '3 pages · 184 KB' },
            { t: 'Memory verses.pdf', s: '1 page · 64 KB' },
          ].map((a, i) => (
            <div key={i} className="row">
              <div className="ico-tile"><Ico name="fileText" size={16} /></div>
              <div className="grow">
                <div className="title">{a.t}</div>
                <div className="sub">{a.s}</div>
              </div>
              <Ico name="trash" size={16} color="var(--color-error)" />
            </div>
          ))}
        </div>

        <button className="btn btn--secondary btn--full" style={{ borderStyle: 'dashed', marginTop: 12 }}>
          <Ico name="upload" size={14} /> Drop a PDF or DOCX
        </button>
      </div>
      <BottomBar>
        <Btn kind="secondary" full>Save draft</Btn>
        <Btn kind="primary" full icon="checkCircle" data-nav-to="a-edit">Publish</Btn>
      </BottomBar>
    </Phone>
  );
}

// 6. Users management
function ScreenAdminUsers() {
  return (
    <Phone>
      <AppBar title="Users" sub="312 total · 6 pending" right={
        <button className="icon-btn"><Ico name="plus" size={18} /></button>
      } />
      <div className="px" style={{ paddingTop: 10 }}>
        <div style={{ position: 'relative' }}>
          <input className="input" placeholder="Search by name or email…" style={{ paddingLeft: 36 }} />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="search" size={16} /></span>
        </div>
        <div className="chip-row" style={{ marginTop: 10 }}>
          <span className="chip active">All</span>
          <span className="chip">Members</span>
          <span className="chip">Students</span>
          <span className="chip">Leaders</span>
          <span className="chip">G12</span>
          <span className="chip">Admins</span>
        </div>
      </div>

      <div className="px" style={{ paddingTop: 6, paddingBottom: 80 }}>
        {[
          { i: 'RF', name: 'Pastor Roshan F.', email: 'roshan@tccr.lk', role: 'G12 Leader', state: 'Active', kind: 'dark' },
          { i: 'SW', name: 'Sahan Wijeratne', email: 'sahan@tccr.lk', role: 'G12 Leader', state: 'Active', kind: 'dark' },
          { i: 'TJ', name: 'Tharushi Jayawardena', email: 'tharushi@tccr.lk', role: 'Leader', state: 'Active', kind: 'dark' },
          { i: 'RP', name: 'Ruwan Perera', email: 'ruwan@gmail.com', role: 'Student', state: 'Active' },
          { i: 'MR', name: 'Maya Rodrigo', email: 'maya@gmail.com', role: 'Member', state: 'Pending student', warn: true },
          { i: 'AB', name: 'Anjali B.', email: 'anjali@gmail.com', role: 'Member', state: 'Active' },
        ].map((u, i) => (
          <div key={i} className="mgmt-row" data-nav-to="a-promote">
            <Avatar initials={u.i} kind={u.kind || 'accent'} />
            <div className="grow">
              <div className="name">{u.name}</div>
              <div className="email">{u.email}</div>
              <div className="row-flex" style={{ marginTop: 4, gap: 4 }}>
                <span className="pill" style={{ background: u.role === 'G12 Leader' ? 'rgba(188,233,85,0.20)' : u.role === 'Leader' ? 'rgba(8,145,178,0.10)' : 'var(--color-light-gray)', color: u.role === 'Leader' ? 'var(--color-info)' : 'var(--color-primary)' }}>{u.role}</span>
                {u.warn
                  ? <span className="badge badge--warning"><Ico name="clock" size={10} /> {u.state}</span>
                  : <span className="badge badge--success">{u.state}</span>}
              </div>
            </div>
            <span className="more"><Ico name="moreH" size={16} /></span>
          </div>
        ))}
      </div>
      <AdminNav active="users" badges={{ appr: '6' }} />
    </Phone>
  );
}

// 7. Promote user (Member → G12 Leader / Leader)
function ScreenAdminPromote() {
  return (
    <Phone>
      <AppBar back title="Promote member" sub="Maya Rodrigo" right={
        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-body-green)', padding: '0 4px' }}>Cancel</span>
      } />

      <div className="px" style={{ paddingTop: 14, paddingBottom: 100 }}>
        <div className="card" style={{ textAlign: 'center', padding: 18 }}>
          <Avatar initials="MR" size="xl" />
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 17, color: 'var(--color-primary)', marginTop: 12 }}>Maya Rodrigo</div>
          <div className="muted">maya@gmail.com</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="pill">Member · since May 2</span>
            <span className="pill" style={{ background: 'rgba(188,233,85,0.20)' }}>Mt Lavinia</span>
          </div>
        </div>

        <SectH title="Choose new role" />
        {[
          { t: 'G12 Leader', s: 'Can create cells, fill reports, and oversee leaders.', ico: 'shieldCheck', active: true },
          { t: 'Leader', s: 'Can create one cell and fill its reports.', ico: 'flag' },
        ].map((r, i) => (
          <div key={i} className="card" style={{ marginBottom: 8, padding: 14, border: r.active ? '2px solid var(--color-primary)' : undefined, background: r.active ? 'rgba(188,233,85,0.10)' : undefined }}>
            <div className="row-flex">
              <span style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${r.active ? 'var(--color-primary)' : 'var(--color-stroke)'}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {r.active && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)' }} />}
              </span>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: r.active ? 'var(--color-accent)' : 'var(--color-light-gray)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ico name={r.ico} size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>{r.t}</div>
                <div className="muted" style={{ marginTop: 2 }}>{r.s}</div>
              </div>
              {r.warn && <span className="badge badge--warning">Super Admin only</span>}
            </div>
          </div>
        ))}

        <Field label="Reporting to (G12 leader)">
          <select className="select" defaultValue="Pastor Roshan F."><option>Pastor Roshan F.</option><option>Sahan Wijeratne</option></select>
        </Field>

        <Field label="Reason (optional)">
          <textarea className="textarea" rows={3} placeholder="Why are you promoting this member?"></textarea>
        </Field>
      </div>
      <BottomBar>
        <Btn kind="secondary" full data-nav-to="a-users">Cancel</Btn>
        <Btn kind="primary" full icon="shieldCheck" data-nav-to="a-users">Promote to G12 Leader</Btn>
      </BottomBar>
    </Phone>
  );
}

// 8. SUPER ADMIN — Manage admins
function ScreenSuperAdminAdmins() {
  return (
    <Phone>
      <AppBar back title="Administrators" sub="3 active · 2 invited" right={
        <button className="icon-btn"><Ico name="search" size={18} /></button>
      } />
      <div className="px" style={{ paddingTop: 12, paddingBottom: 80 }}>
        <div className="card" style={{ background: 'rgba(188,233,85,0.10)', borderStyle: 'dashed', display: 'flex', alignItems: 'center', gap: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="plus" size={18} stroke={2.5} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>Invite an admin</div>
            <div className="muted">Create a new admin account.</div>
          </div>
          <Ico name="arrowRight" size={18} color="var(--color-primary)" />
        </div>

        <div className="muted" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 11, fontWeight: 600 }}>Active</div>
        {[
          { i: 'SW', name: 'Sahan Wijeratne', email: 'sahan@tccr.lk', meta: '8 courses · joined Jan 2026' },
          { i: 'TJ', name: 'Tharushi Jayawardena', email: 'tharushi@tccr.lk', meta: '5 courses · joined Feb 2026' },
          { i: 'KB', name: 'Kasun Bandara', email: 'kasun@tccr.lk', meta: '3 courses · joined Mar 2026' },
        ].map((u, i) => (
          <div key={i} className="mgmt-row">
            <Avatar initials={u.i} kind="dark" />
            <div className="grow">
              <div className="name">{u.name}</div>
              <div className="email">{u.email}</div>
              <div className="muted" style={{ marginTop: 2 }}>{u.meta}</div>
            </div>
            <Badge kind="success"><Ico name="check" size={10} stroke={3} /> Active</Badge>
          </div>
        ))}

        <div className="muted" style={{ margin: '14px 0 8px', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 11, fontWeight: 600 }}>Invited (2)</div>
        {[
          { i: 'AL', name: 'Anjali Liyanage', email: 'anjali@tccr.lk', meta: 'Invited 2 days ago' },
          { i: 'NW', name: 'Nuwan Wickrema', email: 'nuwan@tccr.lk', meta: 'Invited 5 days ago · re-send' },
        ].map((u, i) => (
          <div key={i} className="mgmt-row">
            <Avatar initials={u.i} kind="ghost" />
            <div className="grow">
              <div className="name">{u.name}</div>
              <div className="email">{u.email}</div>
              <div className="muted" style={{ marginTop: 2 }}>{u.meta}</div>
            </div>
            <Badge kind="warning"><Ico name="clock" size={10} /> Pending</Badge>
          </div>
        ))}
      </div>
      <AdminNav active="more" />
    </Phone>
  );
}

// 9. SUPER ADMIN — Audit log
function ScreenSuperAdminAudit() {
  return (
    <Phone>
      <AppBar back title="Audit log" sub="System events" right={
        <button className="icon-btn"><Ico name="filter" size={18} /></button>
      } />
      <div className="px" style={{ paddingTop: 10 }}>
        <div style={{ position: 'relative' }}>
          <input className="input" placeholder="Search events…" style={{ paddingLeft: 36 }} />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="search" size={16} /></span>
        </div>
        <div className="chip-row" style={{ marginTop: 10 }}>
          <span className="chip active">All</span>
          <span className="chip">Auth</span>
          <span className="chip">Users</span>
          <span className="chip">Courses</span>
          <span className="chip">Cells</span>
          <span className="chip">Admin</span>
        </div>
      </div>

      <div className="px" style={{ paddingTop: 6, paddingBottom: 80 }}>
        {[
          { ico: 'shieldCheck', cc: 'rgba(61,181,95,0.15)', c: 'var(--color-success-deep)', t: 'Admin invite accepted', s: 'Sahan W. is now active.', w: '20 min ago', cat: 'Admin' },
          { ico: 'rocket', cc: 'rgba(8,145,178,0.15)', c: 'var(--color-info)', t: 'Course published', s: 'Discipleship 101 · v2 by Tharushi J.', w: '2 h ago', cat: 'Courses' },
          { ico: 'alertTri', cc: 'rgba(217,119,6,0.15)', c: 'var(--color-warning)', t: '12 failed sign-ins', s: 'Single IP (Colombo) · auto-rate-limited.', w: '3 h ago', cat: 'Auth' },
          { ico: 'users', cc: 'var(--color-light-gray)', c: 'var(--color-primary)', t: 'Member auto-approved', s: 'Maya R. signed up via email.', w: '5 h ago', cat: 'Users' },
          { ico: 'shieldCheck', cc: 'rgba(188,233,85,0.30)', c: 'var(--color-primary)', t: 'Promoted to G12 Leader', s: 'Maya R. by Pastor Roshan F.', w: '6 h ago', cat: 'Admin' },
          { ico: 'edit', cc: 'rgba(8,145,178,0.10)', c: 'var(--color-info)', t: 'Course edited', s: 'Foundations of Faith · semester 2 timeline.', w: '1 d ago', cat: 'Courses' },
          { ico: 'cells', cc: 'rgba(21,42,36,0.08)', c: 'var(--color-primary)', t: 'Cell report submitted', s: 'Care · Mt Lavinia · May 14.', w: '3 d ago', cat: 'Cells' },
        ].map((e, i) => (
          <div key={i} className="card" style={{ marginBottom: 8, padding: 12, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div className="ico-tile" style={{ background: e.cc, color: e.c }}><Ico name={e.ico} size={16} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row-flex">
                <div style={{ flex: 1, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>{e.t}</div>
                <span className="pill">{e.cat}</span>
              </div>
              <div className="muted" style={{ marginTop: 2 }}>{e.s}</div>
              <div className="muted" style={{ marginTop: 4 }}><Ico name="clock" size={10} /> {e.w}</div>
            </div>
          </div>
        ))}
      </div>
      <AdminNav active="more" />
    </Phone>
  );
}

// 10. ADMIN MORE — Admin/Super Admin menu screen
function ScreenAdminMore({ role = 'Super Admin' }) {
  const isSuper = role === 'Super Admin';
  return (
    <Phone>
      <AppBar title="More" />
      <div className="px" style={{ paddingTop: 8, paddingBottom: 80 }}>
        <div className="card" data-nav-to={isSuper ? 'p-profile-sa' : 'p-profile-a'} style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar initials={isSuper ? 'SA' : 'AS'} size="lg" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 16, color: '#fff' }}>{isSuper ? 'Pastor Roshan F.' : 'Admin Smoke'}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{isSuper ? 'roshan@tccr.lk' : 'admin@tccr.lk'}</div>
            <span className="badge badge--accent" style={{ marginTop: 6 }}><Ico name="shieldCheck" size={11} /> {role}</span>
          </div>
          <Ico name="chevronRight" size={18} color="rgba(255,255,255,0.6)" />
        </div>

        <div className="list-card" style={{ marginTop: 12 }}>
          {isSuper && <>
            <div className="row" data-nav-to="sa-admins">
              <div className="ico-tile"><Ico name="shieldCheck" size={18} /></div>
              <div className="grow"><div className="title">Administrators</div><div className="sub">3 active · 2 invited</div></div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
            <div className="row" data-nav-to="sa-audit">
              <div className="ico-tile"><Ico name="history" size={18} /></div>
              <div className="grow"><div className="title">Audit log</div><div className="sub">Recent platform activity</div></div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          </>}
          <div className="row" data-nav-to="a-courses">
            <div className="ico-tile"><Ico name="bookOpen" size={18} /></div>
            <div className="grow"><div className="title">Courses</div><div className="sub">18 published · 3 drafts</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="a-users">
            <div className="ico-tile"><Ico name="users" size={18} /></div>
            <div className="grow"><div className="title">Users</div><div className="sub">View and manage 312 users</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="megaphone" size={18} /></div>
            <div className="grow"><div className="title">Announcements</div><div className="sub">Send platform updates</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="settings" size={18} /></div>
            <div className="grow"><div className="title">Settings</div><div className="sub">Account, security, prefs</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">Help & support</div><div className="sub">Contact us, FAQ</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
        </div>

        <Btn kind="secondary" full icon="logOut" data-nav-to="signin" style={{ marginTop: 14 }}>Sign out</Btn>
      </div>
      <AdminNav active="more" />
    </Phone>
  );
}

Object.assign(window, {
  ScreenAdminHome, ScreenAdminApprovals, ScreenAdminCourses,
  ScreenAdminCourseDetail, ScreenAdminCourseCreate,
  ScreenAdminCourseEdit, ScreenAdminAddLesson,
  ScreenAdminUsers, ScreenAdminPromote,
  ScreenSuperAdminAdmins, ScreenSuperAdminAudit, ScreenAdminMore,
});

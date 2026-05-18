// screens-profile.jsx — Profile, Edit, Change Password, Language, Sinhala proof

// 1a. Profile — MEMBER (no learning, no certificates)
function ScreenProfileMember() {
  return (
    <Phone>
      <AppBar title="Profile" right={
        <button className="icon-btn" data-nav-to="p-edit"><Ico name="edit" size={16} /></button>
      } />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', paddingBottom: 14 }}>
          <Avatar initials="RP" size="xl" />
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', marginTop: 14 }}>Ruwan Perera</div>
          <div className="muted">ruwan@gmail.com</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge badge--accent"><Ico name="user" size={11} /> Member</span>
            <span className="badge badge--dark"><Ico name="cells" size={11} /> Care · Mt Lavinia</span>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>Joined March 2026</div>
        </div>

        <div className="card" data-nav-to="m-empty" style={{ background: 'rgba(188,233,85,0.12)', borderColor: 'rgba(188,233,85,0.4)', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-primary)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Ico name="graduation" size={18} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Become a student</div>
            <div className="muted">Request access to Bible School</div>
          </div>
          <Ico name="chevronRight" size={16} color="var(--color-primary)" />
        </div>

        <div className="list-card">
          <div className="row" data-nav-to="p-edit">
            <div className="ico-tile"><Ico name="user" size={18} /></div>
            <div className="grow"><div className="title">Edit profile</div><div className="sub">Name, photo, phone</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="p-pw">
            <div className="ico-tile"><Ico name="key" size={18} /></div>
            <div className="grow"><div className="title">Change password</div><div className="sub">Tap to update</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="bell" size={18} /></div>
            <div className="grow"><div className="title">Notifications</div><div className="sub">2 unread</div></div>
            <span className="badge badge--error">2</span></div>
          <div className="row" data-nav-to="p-lang">
            <div className="ico-tile"><Ico name="globe" size={18} /></div>
            <div className="grow"><div className="title">Language</div><div className="sub">English</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="shield" size={18} /></div>
            <div className="grow"><div className="title">Privacy & security</div><div className="sub">Sessions, data</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
          <div className="row"><div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">Help & support</div><div className="sub">Contact us · FAQ</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
        </div>

        <Btn kind="secondary" full icon="logOut" data-nav-to="signin" style={{ marginTop: 14 }}>Sign out</Btn>
      </div>
      <MemberStudentNav active="profile" />
    </Phone>
  );
}

// 1c. Profile — LEADER / G12 (cells + reports stats, no learning)
function ScreenProfileLeader({ g12 = false }) {
  return (
    <Phone>
      <AppBar title="Profile" right={
        <button className="icon-btn" data-nav-to="p-edit"><Ico name="edit" size={16} /></button>
      } />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', paddingBottom: 14 }}>
          <Avatar initials="SW" size="xl" kind="dark" />
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', marginTop: 14 }}>Sahan Wijeratne</div>
          <div className="muted">sahan@tccr.lk</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge badge--accent"><Ico name="shieldCheck" size={11} /> {g12 ? 'G12 Leader' : 'Leader'}</span>
            <span className="badge badge--dark"><Ico name="cells" size={11} /> {g12 ? '2 cells' : 'Care · Mt Lavinia'}</span>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>Leading since January 2026</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div className="stat-light"><div className="ico"><Ico name="cells" size={14} /></div><div className="n">{g12 ? '2' : '1'}</div><div className="l">{g12 ? 'Cells' : 'Cell'}</div></div>
          <div className="stat-light"><div className="ico"><Ico name="fileText" size={14} /></div><div className="n">38</div><div className="l">Reports</div></div>
          <div className="stat-light"><div className="ico"><Ico name="checkCircle" size={14} /></div><div className="n">94%</div><div className="l">Attendance</div></div>
        </div>

        <div className="list-card">
          <div className="row" data-nav-to="l-home">
            <div className="ico-tile"><Ico name="cells" size={18} /></div>
            <div className="grow"><div className="title">{g12 ? 'My cells' : 'My cell'}</div><div className="sub">{g12 ? '2 active groups' : 'Care · Mt Lavinia'}</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="l-history">
            <div className="ico-tile"><Ico name="history" size={18} /></div>
            <div className="grow"><div className="title">Cell reports</div><div className="sub">38 filed · avg score 8.4</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="p-edit">
            <div className="ico-tile"><Ico name="user" size={18} /></div>
            <div className="grow"><div className="title">Edit profile</div><div className="sub">Name, photo, phone</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="p-pw">
            <div className="ico-tile"><Ico name="key" size={18} /></div>
            <div className="grow"><div className="title">Change password</div><div className="sub">Tap to update</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="bell" size={18} /></div>
            <div className="grow"><div className="title">Notifications</div><div className="sub">Reminders, mentions</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
          <div className="row" data-nav-to="p-lang">
            <div className="ico-tile"><Ico name="globe" size={18} /></div>
            <div className="grow"><div className="title">Language</div><div className="sub">English</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">Help & support</div><div className="sub">Contact us · FAQ</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
        </div>

        <Btn kind="secondary" full icon="logOut" data-nav-to="signin" style={{ marginTop: 14 }}>Sign out</Btn>
      </div>
      <MemberStudentNav active="profile" />
    </Phone>
  );
}

// 1d. Profile — ADMIN / SUPER ADMIN
function ScreenProfileAdmin({ superAdmin = false }) {
  return (
    <Phone>
      <AppBar title="Profile" right={
        <button className="icon-btn" data-nav-to="p-edit"><Ico name="edit" size={16} /></button>
      } />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', paddingBottom: 14 }}>
          <Avatar initials={superAdmin ? 'PR' : 'AS'} size="xl" kind="dark" />
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', marginTop: 14 }}>{superAdmin ? 'Pastor Roshan F.' : 'Admin Smoke'}</div>
          <div className="muted">{superAdmin ? 'roshan@tccr.lk' : 'admin@tccr.lk'}</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge badge--accent"><Ico name="shieldCheck" size={11} /> {superAdmin ? 'Super Admin' : 'Admin'}</span>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>Joined December 2025</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div className="stat-light"><div className="ico"><Ico name="checkCircle" size={14} /></div><div className="n">312</div><div className="l">Approvals</div></div>
          <div className="stat-light"><div className="ico"><Ico name="bookOpen" size={14} /></div><div className="n">18</div><div className="l">Courses</div></div>
          <div className="stat-light"><div className="ico"><Ico name="history" size={14} /></div><div className="n">47</div><div className="l">Today</div></div>
        </div>

        <div className="list-card">
          {superAdmin && (
            <div className="row" data-nav-to="sa-admins">
              <div className="ico-tile"><Ico name="shieldCheck" size={18} /></div>
              <div className="grow"><div className="title">Manage admins</div><div className="sub">3 active · 2 invited</div></div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          )}
          {superAdmin && (
            <div className="row" data-nav-to="sa-audit">
              <div className="ico-tile"><Ico name="history" size={18} /></div>
              <div className="grow"><div className="title">Audit log</div><div className="sub">Recent platform activity</div></div>
              <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
            </div>
          )}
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
          <div className="row" data-nav-to="p-edit">
            <div className="ico-tile"><Ico name="user" size={18} /></div>
            <div className="grow"><div className="title">Edit profile</div><div className="sub">Name, photo, phone</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="p-pw">
            <div className="ico-tile"><Ico name="key" size={18} /></div>
            <div className="grow"><div className="title">Change password</div><div className="sub">Tap to update</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="bell" size={18} /></div>
            <div className="grow"><div className="title">Notifications</div><div className="sub">System alerts, mentions</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
          <div className="row" data-nav-to="p-lang">
            <div className="ico-tile"><Ico name="globe" size={18} /></div>
            <div className="grow"><div className="title">Language</div><div className="sub">English</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row"><div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">Help & support</div><div className="sub">Contact us · FAQ</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" /></div>
        </div>

        <Btn kind="secondary" full icon="logOut" data-nav-to="signin" style={{ marginTop: 14 }}>Sign out</Btn>
      </div>
      <AdminNav active="more" />
    </Phone>
  );
}

// 1. Profile (Student)
function ScreenProfileStudent() {
  return (
    <Phone>
      <AppBar title="Profile" right={
        <button className="icon-btn" data-nav-to="p-edit"><Ico name="edit" size={16} /></button>
      } />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', paddingBottom: 14 }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <Avatar initials="RP" size="xl" />
            <span style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--color-page-bg)' }}>
              <Ico name="edit" size={12} stroke={2.5} />
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', marginTop: 14 }}>Ruwan Perera</div>
          <div className="muted">ruwan@gmail.com</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge badge--accent"><Ico name="graduation" size={11} /> Student</span>
            <span className="badge badge--dark"><Ico name="cells" size={11} /> Care · Mt Lavinia</span>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>Joined March 2026</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div className="stat-light"><div className="ico"><Ico name="bookOpen" size={14} /></div><div className="n">4</div><div className="l">Enrolled</div></div>
          <div className="stat-light"><div className="ico"><Ico name="clock" size={14} /></div><div className="n">23h</div><div className="l">Watched</div></div>
          <div className="stat-light"><div className="ico"><Ico name="flame" size={14} /></div><div className="n">7d</div><div className="l">Streak</div></div>
        </div>

        <div className="list-card">
          <div className="row" data-nav-to="s-mine">
            <div className="ico-tile"><Ico name="graduation" size={18} /></div>
            <div className="grow"><div className="title">My Learning</div><div className="sub">4 courses · 23h watched</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="award" size={18} /></div>
            <div className="grow"><div className="title">Certificates</div><div className="sub">1 earned · 3 in progress</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="bell" size={18} /></div>
            <div className="grow"><div className="title">Notifications</div><div className="sub">2 unread</div></div>
            <span className="badge badge--error">2</span>
          </div>
          <div className="row" data-nav-to="p-lang">
            <div className="ico-tile"><Ico name="globe" size={18} /></div>
            <div className="grow"><div className="title">Language</div><div className="sub">English</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row" data-nav-to="p-pw">
            <div className="ico-tile"><Ico name="shield" size={18} /></div>
            <div className="grow"><div className="title">Privacy & security</div><div className="sub">Password, sessions, data</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">Help & support</div><div className="sub">Contact us · FAQ</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
        </div>

        <Btn kind="secondary" full icon="logOut" data-nav-to="signin" style={{ marginTop: 14 }}>Sign out</Btn>
      </div>
      <MemberStudentNav active="profile" />
    </Phone>
  );
}

// 2. Edit profile
function ScreenEditProfile() {
  return (
    <Phone>
      <AppBar back title="Edit profile" />
      <div className="px" style={{ paddingTop: 14, paddingBottom: 100 }}>
        <div className="card" style={{ textAlign: 'center', padding: '18px 14px' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 12 }}>
            <Avatar initials="RP" size="xl" />
            <span style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '3px solid var(--color-surface)' }}>
              <Ico name="camera" size={13} />
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button className="btn btn--secondary btn--sm" style={{ background: 'var(--color-light-gray)', borderColor: 'transparent' }}><Ico name="camera" size={14} /> Choose photo</button>
            <button className="btn btn--secondary btn--sm" style={{ background: 'var(--color-light-gray)', borderColor: 'transparent' }}><Ico name="camera" size={14} /> Take photo</button>
          </div>
        </div>

        <div className="form-block">
          <div className="form-h" style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 11, color: 'var(--color-body-green)' }}>Personal info</div>
          <div className="field-row">
            <Field label="First name"><input className="input" defaultValue="Ruwan" /></Field>
            <Field label="Last name"><input className="input" defaultValue="Perera" /></Field>
          </div>
          <Field label="Email" hint="Email can't be changed.">
            <input className="input input--locked" defaultValue="ruwan@gmail.com" readOnly />
          </Field>
          <Field label="Phone">
            <input className="input" defaultValue="+94 77 432 1010" />
          </Field>
        </div>

        <div className="list-card" style={{ marginBottom: 12 }}>
          <div className="row" data-nav-to="p-pw">
            <div className="ico-tile"><Ico name="key" size={18} /></div>
            <div className="grow"><div className="title">Change password</div><div className="sub">Tap to update your password</div></div>
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Edit</span>
          </div>
        </div>

        <div className="form-block">
          <div className="form-h"><span className="num-badge"><Ico name="sun" size={11} /></span> Appearance</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[
              { i: 'sun', t: 'Light', s: 'Bright surfaces' },
              { i: 'moon', t: 'Dark', s: 'Easy on eyes' },
              { i: 'phone', t: 'System', s: 'Follow device', active: true },
            ].map((m, i) => (
              <div key={i} style={{ border: m.active ? '2px solid var(--color-accent)' : '1px solid var(--color-stroke)', borderRadius: 12, padding: '12px 10px', background: m.active ? 'rgba(188,233,85,0.12)' : 'var(--color-surface)', textAlign: 'left' }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: m.active ? 'var(--color-primary)' : 'var(--color-light-gray)', color: m.active ? 'var(--color-accent)' : 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                  <Ico name={m.i} size={14} />
                </div>
                <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 12, color: 'var(--color-primary)' }}>{m.t}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 10, color: 'var(--color-body-green)', lineHeight: 1.3, marginTop: 2 }}>{m.s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full data-nav-to="p-profile">Cancel</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="p-profile">Save</Btn>
      </BottomBar>
    </Phone>
  );
}

// 3. Change password
function ScreenChangePassword() {
  return (
    <Phone>
      <AppBar back title="Change password" />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 100 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--color-light-gray)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: 14 }}>
          <Ico name="key" size={24} />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: 'var(--color-primary)', margin: '0 0 6px' }}>Update your password</h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 20px', lineHeight: 1.55 }}>
          For your security, you'll be signed out of other devices after saving.
        </p>
        <Field label="Current password">
          <div style={{ position: 'relative' }}>
            <input className="input" type="password" placeholder="••••••••" />
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="eye" size={16} /></span>
          </div>
        </Field>
        <Field label="New password" hint="At least 8 characters with one number.">
          <input className="input" type="password" placeholder="••••••••" />
        </Field>
        <Field label="Confirm new password">
          <input className="input" type="password" placeholder="••••••••" />
        </Field>

        <div style={{ display: 'flex', gap: 4, marginTop: 4, marginBottom: 4 }}>
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--color-success)' }} />
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--color-success)' }} />
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--color-warning)' }} />
          <span style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--color-stroke)' }} />
        </div>
        <div className="muted">Strength: <b style={{ color: 'var(--color-warning)' }}>Good</b></div>
      </div>
      <BottomBar>
        <Btn kind="secondary" full data-nav-to="p-profile">Cancel</Btn>
        <Btn kind="primary" full icon="check" data-nav-to="p-profile">Update password</Btn>
      </BottomBar>
    </Phone>
  );
}

// 4. Language switcher
function ScreenLanguageSwitcher() {
  const langs = [
    { code: 'EN', name: 'English', sub: 'English', active: true },
    { code: 'සි', name: 'සිංහල', sub: 'Sinhala' },
    { code: 'த', name: 'தமிழ்', sub: 'Tamil' },
  ];
  return (
    <Phone>
      <AppBar back title="Language" />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--color-light-gray)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: 14 }}>
          <Ico name="globe" size={24} />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: 'var(--color-primary)', margin: '0 0 6px' }}>Pick your language</h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 18px', lineHeight: 1.55 }}>
          The whole app — UI, course material and announcements — will switch.
        </p>
        <div className="list-card">
          {langs.map((l, i) => (
            <div key={i} className="row" data-nav-to={l.code === 'සි' ? 'p-sinhala' : 'p-profile'} style={{ background: l.active ? 'rgba(188,233,85,0.18)' : undefined }}>
              <div className="ico-tile" style={{ background: l.active ? 'var(--color-accent)' : 'var(--color-light-gray)', color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{l.code}</div>
              <div className="grow"><div className="title">{l.name}</div><div className="sub">{l.sub}</div></div>
              {l.active
                ? <Ico name="checkCircle" size={20} color="var(--color-primary)" stroke={2} />
                : <Ico name="chevronRight" size={16} color="var(--color-body-green)" />}
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 14, background: 'var(--color-info-bg)', borderColor: '#BFE5F1', display: 'flex', gap: 10 }}>
          <Ico name="alertCircle" size={18} color="var(--color-info)" />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', lineHeight: 1.5 }}>
            Some course material may not be available in every language. We'll fall back to the original.
          </div>
        </div>
      </div>
    </Phone>
  );
}

// 5. Profile in Sinhala (proof of language localization)
function ScreenProfileSinhala() {
  return (
    <Phone>
      <AppBar title="පැතිකඩ" right={
        <button className="icon-btn"><Ico name="edit" size={16} /></button>
      } />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 80 }}>
        <div style={{ textAlign: 'center', paddingBottom: 14 }}>
          <Avatar initials="රු" size="xl" />
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 20, color: 'var(--color-primary)', marginTop: 14 }}>රුවන් පෙරේරා</div>
          <div className="muted">ruwan@gmail.com</div>
          <div className="row-flex" style={{ justifyContent: 'center', gap: 6, marginTop: 8 }}>
            <span className="badge badge--accent"><Ico name="graduation" size={11} /> ශිෂ්‍ය</span>
            <span className="badge badge--dark"><Ico name="cells" size={11} /> Care · මවුන්ට් ලැවීනියා</span>
          </div>
          <div className="muted" style={{ marginTop: 6 }}>2026 මාර්තු මස සිට</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div className="stat-light"><div className="ico"><Ico name="bookOpen" size={14} /></div><div className="n">4</div><div className="l">ලියාපදිංචි</div></div>
          <div className="stat-light"><div className="ico"><Ico name="clock" size={14} /></div><div className="n">23h</div><div className="l">බැලූ වේලාව</div></div>
          <div className="stat-light"><div className="ico"><Ico name="flame" size={14} /></div><div className="n">7d</div><div className="l">අඛණ්ඩව</div></div>
        </div>

        <div className="list-card">
          <div className="row">
            <div className="ico-tile"><Ico name="graduation" size={18} /></div>
            <div className="grow"><div className="title">මගේ ඉගෙනීම</div><div className="sub">පාඨමාලා 4 · පැය 23 බැලූවා</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="award" size={18} /></div>
            <div className="grow"><div className="title">සහතික</div><div className="sub">1 ලබා ඇත · 3 ක් ක්‍රියාත්මක</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="bell" size={18} /></div>
            <div className="grow"><div className="title">දැනුම්දීම්</div><div className="sub">2 කියවා නැත</div></div>
            <span className="badge badge--error">2</span>
          </div>
          <div className="row">
            <div className="ico-tile" style={{ background: 'var(--color-accent)' }}><Ico name="globe" size={18} /></div>
            <div className="grow"><div className="title">භාෂාව</div><div className="sub">සිංහල</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="shield" size={18} /></div>
            <div className="grow"><div className="title">පෞද්ගලිකත්වය හා ආරක්ෂාව</div><div className="sub">මුරපදය, සැසි, දත්ත</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
          <div className="row">
            <div className="ico-tile"><Ico name="help" size={18} /></div>
            <div className="grow"><div className="title">උදව් සහ සහාය</div><div className="sub">අප හා සම්බන්ධ වන්න · නිතර අසන ප්‍රශ්න</div></div>
            <Ico name="chevronRight" size={16} color="var(--color-body-green)" />
          </div>
        </div>
        <Btn kind="secondary" full icon="logOut" style={{ marginTop: 14 }}>ඉවත් වන්න</Btn>
      </div>
      <BottomNav items={[
        { icon: 'grid',     label: 'මුල් පිටුව', active: false },
        { icon: 'cells',    label: 'සෙල්', active: false },
        { icon: 'bookOpen', label: 'බයිබල් පාසල', active: false },
        { icon: 'user',     label: 'පැතිකඩ', active: true },
      ]} />
    </Phone>
  );
}

Object.assign(window, {
  ScreenProfileMember, ScreenProfileLeader, ScreenProfileAdmin,
  ScreenProfileStudent, ScreenEditProfile, ScreenChangePassword,
  ScreenLanguageSwitcher, ScreenProfileSinhala,
});

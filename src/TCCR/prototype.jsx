// prototype.jsx — Live, navigable wrapper around the existing screens.
// Role tabs + ordered flow per role + tap-to-navigate (bottom-nav + back button + prev/next).

const FLOWS = {
  auth: {
    label: 'Onboarding',
    sub: 'First launch + auth',
    initial: 'lang',
    tabs: {},
    order: ['lang', 'welcome', 'signin', 'signup', 'forgot'],
  },
  member: {
    label: 'Member',
    sub: 'Default after sign-up',
    initial: 'm-home',
    tabs: { Home: 'm-home', 'Cell Groups': 'm-cells', 'Bible School': 'm-empty', Profile: 'p-profile-m' },
    order: ['m-home', 'm-cells', 'm-cell', 'm-empty', 'm-pending', 'p-profile-m'],
  },
  memberstudent: {
    label: 'Member → Student',
    sub: 'Full join journey',
    initial: 'm-home',
    tabs: { Home: 'm-home', 'Cell Groups': 'm-cell', 'Bible School': 's-home', Profile: 'p-profile' },
    order: ['m-home', 'm-empty', 'm-pending', 's-home', 's-browse', 's-course-browse', 's-batch', 's-mine', 's-course', 's-subject', 's-lesson', 'p-profile'],
  },
  g12: {
    label: 'G12 Leader',
    sub: 'Oversees leaders + cells',
    initial: 'l-dash',
    tabs: { Home: 'l-dash', 'Cell Groups': 'l-home', 'Bible School': 's-home', Profile: 'p-profile-g' },
    order: ['l-dash', 'l-home', 'l-view-only', 'l-create', 'l-edit', 'l-add-members', 'l-add-leader', 'l-history', 'l-report-view', 'l-report', 'p-profile-g'],
  },
  leader: {
    label: 'Leader',
    sub: 'Runs one cell',
    initial: 'l-dash-l',
    tabs: { Home: 'l-dash-l', 'Cell Groups': 'l-home', 'Bible School': 's-home', Profile: 'p-profile-l' },
    order: ['l-dash-l', 'l-home', 'l-view-only', 'l-create', 'l-edit', 'l-add-members', 'l-history', 'l-report-view', 'l-report', 'p-profile-l'],
  },
  admin: {
    label: 'Admin',
    sub: 'Approves + authors',
    initial: 'a-home',
    tabs: { Home: 'a-home', Approvals: 'a-approv', Users: 'a-users', Courses: 'a-courses', More: 'a-more' },
    order: ['a-home', 'a-approv', 'a-courses', 'a-course', 'a-course-new', 'a-edit', 'a-lesson', 'a-users', 'a-promote', 'a-more', 'p-profile-a'],
  },
  super: {
    label: 'Super Admin',
    sub: 'Adds admins + audit',
    initial: 'a-home',
    tabs: { Home: 'a-home', Approvals: 'a-approv', Users: 'a-users', Courses: 'a-courses', More: 'sa-more' },
    order: ['a-home', 'a-approv', 'a-courses', 'a-course', 'a-course-new', 'a-edit', 'a-lesson', 'a-users', 'a-promote', 'sa-more', 'sa-admins', 'sa-audit', 'p-profile-sa'],
  },
};

const SCREENS = {
  // Auth
  'lang':    { t: 'Language picker', g: 'Onboarding', c: () => <ScreenLanguage /> },
  'welcome': { t: 'Welcome',          g: 'Onboarding', c: () => <ScreenWelcome /> },
  'signin':  { t: 'Sign in',          g: 'Onboarding', c: () => <ScreenSignIn /> },
  'signup':  { t: 'Sign up',          g: 'Onboarding', c: () => <ScreenSignUp /> },
  'forgot':  { t: 'Forgot password',  g: 'Onboarding', c: () => <ScreenForgot /> },
  // Member
  'm-home':    { t: 'Home',           g: 'Member', c: () => <ScreenMemberHome /> },
  'm-cells':   { t: 'Cell Groups',    g: 'Member', c: () => <ScreenMemberCells /> },
  'm-cell':    { t: 'My cell',        g: 'Member', c: () => <ScreenMemberCellDetail /> },
  'm-empty':   { t: 'Bible School · empty', g: 'Member', c: () => <ScreenMemberBibleEmpty /> },
  'm-pending': { t: 'Student request · pending', g: 'Member', c: () => <ScreenMemberBiblePending /> },
  // Student
  's-home':    { t: 'Bible School home', g: 'Student', c: () => <ScreenStudentBibleHome /> },
  's-browse':  { t: 'Browse courses',  g: 'Student', c: () => <ScreenStudentBrowse /> },
  's-course-browse': { t: 'Course · browse-only', g: 'Student', c: () => <ScreenStudentCourseBrowse /> },
  's-batch':   { t: 'Request batch',   g: 'Student', c: () => <ScreenStudentBatchRequest /> },
  's-mine':    { t: 'My Learning',     g: 'Student', c: () => <ScreenStudentMyLearning /> },
  's-course':  { t: 'Course · locked semester', g: 'Student', c: () => <ScreenStudentCourseView /> },
  's-subject': { t: 'Subject',         g: 'Student', c: () => <ScreenStudentSubject /> },
  's-lesson':  { t: 'Lesson · video',  g: 'Student', c: () => <ScreenStudentLesson /> },
  // Leader
  'l-dash':    { t: 'Executive dashboard · G12', g: 'Leader', c: () => <ScreenLeaderDashboard g12={true} /> },
  'l-dash-l':  { t: 'Executive dashboard · Leader', g: 'Leader', c: () => <ScreenLeaderDashboard g12={false} /> },
  'l-home':    { t: 'Cells dashboard', g: 'Leader', c: () => <ScreenLeaderCells /> },
  'l-create':  { t: 'Create cell',     g: 'Leader', c: () => <ScreenLeaderCreateCell /> },
  'l-edit':    { t: 'Edit cell',       g: 'Leader', c: () => <ScreenLeaderEditCell /> },
  'l-add-members': { t: 'Add members',  g: 'Leader', c: () => <ScreenLeaderAddMembers /> },
  'l-report':  { t: 'Cell report',     g: 'Leader', c: () => <ScreenLeaderReportForm /> },
  'l-history': { t: 'Cell meetings + reports', g: 'Leader', c: () => <ScreenLeaderReportHistory /> },
  'l-report-view': { t: 'View report (read-only)', g: 'Leader', c: () => <ScreenLeaderReportView /> },
  'l-view-only': { t: 'View other cell (read-only)', g: 'Leader', c: () => <ScreenLeaderCellViewOnly /> },
  'l-add-leader': { t: 'Add a leader',  g: 'Leader', c: () => <ScreenG12AddLeader /> },
  // Admin
  'a-home':    { t: 'Admin home',      g: 'Admin', c: () => <ScreenAdminHome /> },
  'a-approv':  { t: 'Approvals queue', g: 'Admin', c: () => <ScreenAdminApprovals /> },
  'a-courses': { t: 'Courses',         g: 'Admin', c: () => <ScreenAdminCourses /> },
  'a-course':   { t: 'Course detail',    g: 'Admin', c: () => <ScreenAdminCourseDetail /> },
  'a-course-new':{t: 'New course',       g: 'Admin', c: () => <ScreenAdminCourseCreate /> },
  'a-edit':    { t: 'Edit course',     g: 'Admin', c: () => <ScreenAdminCourseEdit /> },
  'a-lesson':  { t: 'Add lesson',      g: 'Admin', c: () => <ScreenAdminAddLesson /> },
  'a-users':   { t: 'Users',           g: 'Admin', c: () => <ScreenAdminUsers /> },
  'a-promote': { t: 'Promote member',  g: 'Admin', c: () => <ScreenAdminPromote /> },
  'a-more':    { t: 'Admin more menu', g: 'Admin', c: () => <ScreenAdminMore role="Admin" /> },
  // Super
  'sa-more':   { t: 'Super Admin more', g: 'Super', c: () => <ScreenAdminMore role="Super Admin" /> },
  'sa-admins': { t: 'Administrators',  g: 'Super', c: () => <ScreenSuperAdminAdmins /> },
  'sa-audit':  { t: 'Audit log',       g: 'Super', c: () => <ScreenSuperAdminAudit /> },
  // Profile
  'p-profile-m':  { t: 'Profile · Member',     g: 'Profile', c: () => <ScreenProfileMember /> },
  'p-profile':    { t: 'Profile · Student',    g: 'Profile', c: () => <ScreenProfileStudent /> },
  'p-profile-l':  { t: 'Profile · Leader',     g: 'Profile', c: () => <ScreenProfileLeader g12={false} /> },
  'p-profile-g':  { t: 'Profile · G12 Leader', g: 'Profile', c: () => <ScreenProfileLeader g12={true} /> },
  'p-profile-a':  { t: 'Profile · Admin',      g: 'Profile', c: () => <ScreenProfileAdmin /> },
  'p-profile-sa': { t: 'Profile · Super Admin', g: 'Profile', c: () => <ScreenProfileAdmin superAdmin /> },
  'p-edit':    { t: 'Edit profile',     g: 'Profile', c: () => <ScreenEditProfile /> },
  'p-pw':      { t: 'Change password',  g: 'Profile', c: () => <ScreenChangePassword /> },
  'p-lang':    { t: 'Language',         g: 'Profile', c: () => <ScreenLanguageSwitcher /> },
  'p-sinhala': { t: 'Profile · Sinhala', g: 'Profile', c: () => <ScreenProfileSinhala /> },
};

function Prototype() {
  const [role, setRole] = React.useState('member');
  const [screen, setScreen] = React.useState(FLOWS.member.initial);
  const [history, setHistory] = React.useState([]);
  const phoneRef = React.useRef(null);

  const flow = FLOWS[role];

  const go = (id, pushHistory = true) => {
    if (!SCREENS[id]) return;
    if (pushHistory && id !== screen) setHistory((h) => [...h, screen]);
    setScreen(id);
    // scroll the phone-body back to top
    setTimeout(() => {
      const body = phoneRef.current?.querySelector('.phone-body');
      if (body) body.scrollTop = 0;
    }, 30);
  };

  const back = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setScreen(prev);
      return h.slice(0, -1);
    });
  };

  const switchRole = (r) => {
    setRole(r);
    setScreen(FLOWS[r].initial);
    setHistory([]);
  };

  const orderIndex = flow.order.indexOf(screen);
  const nextInFlow = orderIndex >= 0 && orderIndex < flow.order.length - 1 ? flow.order[orderIndex + 1] : null;
  const prevInFlow = orderIndex > 0 ? flow.order[orderIndex - 1] : null;

  // Event delegation — intercept clicks inside the phone for bottom-nav,
  // back-button, and a few prominent CTAs we map to navigation.
  React.useEffect(() => {
    const el = phoneRef.current;
    if (!el) return;
    const handler = (e) => {
      // Back button (the round arrowLeft in the appbar)
      const backBtn = e.target.closest('.appbar .back-btn');
      if (backBtn) { e.preventDefault(); back(); return; }

      // Bottom-nav item
      const navItem = e.target.closest('.bottom-nav .item');
      if (navItem) {
        // Get the label span (the direct-child span that is NOT .ico)
        const labelEl = Array.from(navItem.children).find(c => c.tagName === 'SPAN' && !c.classList.contains('ico'));
        const lbl = labelEl?.textContent?.trim();
        const dest = flow.tabs[lbl];
        if (dest && dest !== screen) { e.preventDefault(); go(dest); }
        return;
      }

      // Explicit nav hotspots — any element marked data-nav-to="<screen-id>"
      const hotspot = e.target.closest('[data-nav-to]');
      if (hotspot) {
        const dest = hotspot.getAttribute('data-nav-to');
        if (dest && dest !== screen) { e.preventDefault(); go(dest); }
        return;
      }
    };
    el.addEventListener('click', handler);
    return () => el.removeEventListener('click', handler);
  }, [role, screen, history.length]);

  const SCREEN = SCREENS[screen];

  // Group screens for the left list
  const groups = {};
  flow.order.forEach((id) => {
    const s = SCREENS[id]; if (!s) return;
    (groups[s.g] ||= []).push({ id, ...s });
  });

  return (
    <div className="proto-root">
      <header className="proto-topbar">
        <div className="proto-brand">
          <span className="tccr-mark" style={{ width: 36, height: 36, borderRadius: 10 }}></span>
          <div>
            <div className="proto-brand-name">TCCR</div>
            <div className="proto-brand-sub">Live prototype · tap to navigate</div>
          </div>
        </div>
        <div className="proto-roles">
          {Object.entries(FLOWS).map(([k, v]) => (
            <button key={k} className={`proto-role ${role === k ? 'active' : ''}`} onClick={() => switchRole(k)}>
              <span>{v.label}</span>
              <small>{v.sub}</small>
            </button>
          ))}
        </div>
        <button className="proto-reset" onClick={() => switchRole(role)} title="Reset this flow">
          <Ico name="refresh" size={14} /> Reset
        </button>
      </header>

      <div className="proto-body">
        <aside className="proto-left">
          <div className="proto-left-h">
            <div className="proto-left-title">{flow.label} flow</div>
            <div className="proto-left-sub">{flow.order.length} screens</div>
          </div>
          {Object.entries(groups).map(([g, items]) => (
            <div key={g} className="proto-group">
              <div className="proto-group-h">{g}</div>
              {items.map((it) => (
                <button key={it.id} className={`proto-nav ${screen === it.id ? 'active' : ''}`} onClick={() => go(it.id)}>
                  <span className="proto-dot" />
                  <span className="proto-nav-t">{it.t}</span>
                  {screen === it.id && <Ico name="arrowRight" size={13} />}
                </button>
              ))}
            </div>
          ))}
        </aside>

        <main className="proto-stage">
          <div className="proto-hint">
            <Ico name="zap" size={12} />
            <span>Tap the <b>bottom-nav tabs</b> and the <b>back arrow</b> inside the phone — they're live. Use Prev / Next for the linear flow.</span>
          </div>

          <div className="proto-phone-wrap" ref={phoneRef} key={screen}>
            {SCREEN ? SCREEN.c() : <div className="proto-empty">Pick a screen.</div>}
          </div>

          <div className="proto-controls">
            <button className="proto-ctrl" onClick={back} disabled={history.length === 0}>
              <Ico name="arrowLeft" size={14} /> Back
            </button>
            <div className="proto-progress">
              <span className="proto-progress-l">{flow.label}</span>
              <div className="proto-progress-bar">
                {flow.order.map((id, i) => (
                  <span key={id} className={`tick ${i <= orderIndex ? 'on' : ''} ${i === orderIndex ? 'cur' : ''}`} title={SCREENS[id]?.t} onClick={() => go(id)} />
                ))}
              </div>
              <span className="proto-progress-r">{orderIndex + 1} / {flow.order.length}</span>
            </div>
            <button className="proto-ctrl primary" onClick={() => nextInFlow && go(nextInFlow)} disabled={!nextInFlow}>
              Next <Ico name="arrowRight" size={14} />
            </button>
          </div>
        </main>

        <aside className="proto-right">
          <div className="proto-card">
            <div className="proto-card-h"><Ico name="zap" size={14} /> Try this</div>
            {TIPS[role]?.map((t, i) => (
              <div key={i} className="proto-tip"><span className="proto-tip-n">{i + 1}</span> {t}</div>
            ))}
          </div>
          <div className="proto-card">
            <div className="proto-card-h"><Ico name="list" size={14} /> What this role can do</div>
            {ABILITIES[role]?.map((a, i) => (
              <div key={i} className="proto-ability">
                <Ico name="check" size={12} stroke={3} color="var(--color-success-deep)" />
                <span>{a}</span>
              </div>
            ))}
          </div>
          <div className="proto-jump">
            <a href="index.html" className="proto-jump-link">
              <Ico name="grid" size={13} /> All screens (canvas view)
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

const TIPS = {
  auth: [
    'Pick a language to see how the choice persists into Profile.',
    "Sign Up is approval-free — members join straight away.",
    'Forgot? hints reuse Apple/Google if you signed up with them.',
  ],
  member: [
    'Notice Cell Groups: only your own cell is enabled. Others are dim.',
    'Tap "Bible School" — you\'re prompted to become a student.',
    'Once requested, the screen flips to a pending state.',
  ],
  memberstudent: [
    'Starts on Member home with no learning yet.',
    'Hop to Bible School — request to become a student, then wait.',
    'After approval, the Bible School tab opens up: browse, pick a batch, enroll.',
    'Final screen is a live lesson with YouTube + attachments.',
  ],
  g12: [
    'Dashboard shows ALL the cells under your oversight + analytics.',
    'Tap a cell to edit it, add members, or fill the cell report.',
    'Filling a report takes ~2 minutes per week.',
  ],
  leader: [
    'Leaders run one cell — the flow starts on "Create cell".',
    'Same hold-cell + report experience as G12, but scope is your own group only.',
    'History gives a satisfaction score per meeting.',
  ],
  admin: [
    'Approvals: members auto-approve, so the queue is student requests + enrolments.',
    'Course edit handles batches with timelines that drive student-side locks.',
    'Promote a member straight to G12 or Leader.',
  ],
  super: [
    'Adds Manage Admins (invite, revoke) on top of Admin powers.',
    'Audit log records every system event with category filters.',
  ],
};

const ABILITIES = {
  auth: ['Pick language', 'Email / Apple / Google sign-in', 'Self-serve sign-up (no approval)', 'Password reset'],
  member: ['Browse all cell groups (others disabled)', 'View own cell detail', 'Request to become a student', 'Manage own profile'],
  memberstudent: ['Everything a Member can do', 'Once approved: browse courses + batches', 'Enroll in a batch', 'View enrolled course → semester → subject → lesson', 'Watch YouTube lessons + download attachments'],
  g12: ['Everything a Leader does — across multiple cells', 'Cell-group analytics dashboard', 'Create cells + add members', 'File 16-field cell report'],
  leader: ['Create ONE cell group + add members', 'File the 16-field cell report', 'View report history for that cell'],
  admin: ['Approve student & enrolment requests', 'Author courses, batches, semesters, subjects, lessons', 'Add YouTube videos + PDF attachments', 'Set semester timelines (auto-lock for students)', 'Manage all users, promote to G12/Leader'],
  super: ['Everything Admin can do', 'Invite & manage other admins', 'View full audit log'],
};

ReactDOM.createRoot(document.getElementById('proto-root')).render(<Prototype />);

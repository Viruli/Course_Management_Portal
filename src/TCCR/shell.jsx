// shell.jsx — Reusable phone-frame chrome: Phone, StatusBar, AppBar, BottomNav, TopHero

function Phone({ children, dark = false, scrollable = true }) {
  return (
    <div className={`phone ${dark ? 'phone--dark' : ''}`}>
      <PhoneStatus dark={dark} />
      <div className="phone-body" style={{ overflowY: scrollable ? 'auto' : 'hidden' }}>
        {children}
      </div>
      <div className="phone-handle" />
    </div>
  );
}

function PhoneStatus({ dark = false, time = "8:51" }) {
  return (
    <div className="phone-status">
      <span className="time">{time}</span>
      <div className="punch" />
      <div className="icons">
        <Ico name="bell" size={11} stroke={2} />
        <span style={{ width: 4 }} />
        <svg width="14" height="11" viewBox="0 0 14 11" fill="currentColor">
          <rect x="0" y="7" width="2" height="4" rx="0.5"/>
          <rect x="3" y="5" width="2" height="6" rx="0.5"/>
          <rect x="6" y="3" width="2" height="8" rx="0.5"/>
          <rect x="9" y="1" width="2" height="10" rx="0.5"/>
        </svg>
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 5a8 8 0 0 1 12 0"/>
          <path d="M3.5 7a4.5 4.5 0 0 1 7 0"/>
          <circle cx="7" cy="9" r="0.5" fill="currentColor"/>
        </svg>
        <svg width="22" height="11" viewBox="0 0 22 11">
          <rect x="0.5" y="1.5" width="18" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1"/>
          <rect x="19" y="4" width="2" height="3" rx="0.5" fill="currentColor"/>
          <rect x="2" y="3" width="13" height="5" rx="1" fill="#3DB55F"/>
        </svg>
      </div>
    </div>
  );
}

// Top app bar with optional back button, title, sub, right action
function AppBar({ back = false, title, sub, right, onBack }) {
  return (
    <div className="appbar">
      {back && (
        <button className="back-btn" onClick={onBack}>
          <Ico name="arrowLeft" size={18} />
        </button>
      )}
      <div className="title">
        {title}
        {sub && <span className="sub">{sub}</span>}
      </div>
      {right}
    </div>
  );
}

// TopHero — large dark hero panel used on home screens
function TopHero({ brand = "TCCR", title, accent, sub, right, children }) {
  return (
    <div className="hero-card">
      <div className="row-top">
        <span className="brand">
          <span className="tccr-mark"></span>
          {brand}
        </span>
        <div className="row-flex">
          {right}
        </div>
      </div>
      {title && (
        <h1 className="h1">
          {title}{accent && <> <span className="accent">{accent}</span></>}
        </h1>
      )}
      {sub && <p className="sub">{sub}</p>}
      {children}
    </div>
  );
}

// Bottom nav — items: [{ icon, label, active, badge }]
function BottomNav({ items }) {
  return (
    <div className="bottom-nav">
      {items.map((it, i) => (
        <div key={i} className={`item ${it.active ? 'active' : ''}`}>
          <span className="ico">
            <Ico name={it.icon} size={20} />
            {it.badge && <span className="badge-dot">{it.badge}</span>}
          </span>
          <span>{it.label}</span>
        </div>
      ))}
    </div>
  );
}

// Pre-built bottom nav variants
function MemberStudentNav({ active = 'home', badges = {} }) {
  return (
    <BottomNav items={[
      { icon: 'grid', label: 'Home', active: active === 'home', badge: badges.home },
      { icon: 'cells', label: 'Cell Groups', active: active === 'cells', badge: badges.cells },
      { icon: 'bookOpen', label: 'Bible School', active: active === 'bible', badge: badges.bible },
      { icon: 'user', label: 'Profile', active: active === 'profile', badge: badges.profile },
    ]} />
  );
}

function LeaderNav({ active = 'home', badges = {} }) {
  return (
    <BottomNav items={[
      { icon: 'grid', label: 'Home', active: active === 'home' },
      { icon: 'cells', label: 'Cell Groups', active: active === 'cells' },
      { icon: 'bookOpen', label: 'Bible School', active: active === 'bible' },
      { icon: 'user', label: 'Profile', active: active === 'profile' },
    ]} />
  );
}

function AdminNav({ active = 'home', badges = {} }) {
  return (
    <BottomNav items={[
      { icon: 'grid',     label: 'Home',      active: active === 'home' },
      { icon: 'list',     label: 'Approvals', active: active === 'appr', badge: badges.appr },
      { icon: 'users',    label: 'Users',     active: active === 'users' },
      { icon: 'bookOpen', label: 'Courses',   active: active === 'crs' },
      { icon: 'list', label: 'More',      active: active === 'more' },
    ]} />
  );
}

// Avatar
function Avatar({ initials, kind = 'accent', size = 'md' }) {
  return <span className={`avatar avatar--${size} ${kind === 'ghost' ? 'avatar--ghost' : kind === 'dark' ? 'avatar--dark' : ''}`}>{initials}</span>;
}

// Badge
function Badge({ children, kind = 'success' }) {
  return <span className={`badge badge--${kind}`}>{children}</span>;
}

// Button
function Btn({ children, kind = 'primary', size, icon, full, ...rest }) {
  const classes = ['btn', `btn--${kind}`];
  if (size) classes.push(`btn--${size}`);
  if (full) classes.push('btn--full');
  return (
    <button className={classes.join(' ')} {...rest}>
      {icon && <Ico name={icon} size={16} />}
      {children}
    </button>
  );
}

// Sticky bottom action bar
function BottomBar({ children }) {
  return <div className="sticky-bottom">{children}</div>;
}

// Subtab pill row
function SubTabs({ tabs, active }) {
  return (
    <div className="subtabs">
      {tabs.map((t, i) => (
        <div key={i} className={`tab ${active === (t.id || t.label) ? 'active' : ''}`}>{t.label}</div>
      ))}
    </div>
  );
}

// Segmented control with optional badge counts
function Segments({ segs, active, onChange }) {
  return (
    <div className="segments">
      {segs.map((s, i) => {
        const id = s.id || s.label;
        return (
          <div key={i} className={`seg ${active === id ? 'active' : ''}`} onClick={() => onChange && onChange(id)} style={{ cursor: onChange ? 'pointer' : 'default' }}>
            <span>{s.label}</span>
            {s.count !== undefined && <span className="count">{s.count}</span>}
          </div>
        );
      })}
    </div>
  );
}

// Section header
function SectH({ title, action }) {
  return (
    <div className="sect-h">
      <h2>{title}</h2>
      {action && <span className="link">{action} <Ico name="arrowRight" size={12} /></span>}
    </div>
  );
}

// Empty state
function EmptyState({ icon = 'bookOpen', title, body, action }) {
  return (
    <div className="empty-state">
      <span className="ring"><Ico name={icon} size={26} /></span>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}

// YouTube-styled video frame (placeholder, no real embed for canvas)
function VideoFrame({ progress = 30, time = "4:12 / 12:45" }) {
  return (
    <div className="video-frame">
      <span className="play-btn"><Ico name="play" size={20} color="#FF0000" stroke={0} fill="#FF0000" /></span>
      <span className="yt-logo">YOUTUBE</span>
      <div className="yt-bar">
        <Ico name="pause" size={11} color="#fff" stroke={2.5} />
        <span>{time}</span>
        <div className="yt-progress"><i style={{ width: `${progress}%` }} /></div>
      </div>
    </div>
  );
}

// Field helpers
function Field({ label, children, hint }) {
  return (
    <div className="field">
      {label && <label className="label">{label}</label>}
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

function Input({ ...rest }) { return <input className="input" {...rest} />; }
function Textarea({ ...rest }) { return <textarea className="textarea" rows={3} {...rest} />; }
function Select({ children, ...rest }) { return <select className="select" {...rest}>{children}</select>; }

function ChoiceGroup({ options, value }) {
  return (
    <div className="choice-group">
      {options.map((o, i) => (
        <div key={i} className={`choice ${value === o ? 'active' : ''}`}>{o}</div>
      ))}
    </div>
  );
}

// Section sub-nav — sticky pill row that appears inside a section
function SectionNav({ tabs, active, onChange }) {
  return (
    <div className="section-nav">
      <div className="track">
        {tabs.map((t, i) => {
          const id = t.id || t.label;
          return (
            <div key={i} className={`seg-item ${active === id ? 'active' : ''}`}
              onClick={() => onChange && onChange(id)}
              {...(t.nav ? { 'data-nav-to': t.nav } : {})}>
              {t.icon && <Ico name={t.icon} size={13} />}
              <span>{t.label}</span>
              {t.count !== undefined && <span className="count">{t.count}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Contextual FAB — primary action floating above bottom nav
function Fab({ icon = 'plus', label, kind = 'primary', ...rest }) {
  return (
    <button className={`fab ${kind === 'accent' ? 'fab--accent' : ''}`} {...rest}>
      <span className="fab-ico"><Ico name={icon} size={14} stroke={2.5} /></span>
      {label}
    </button>
  );
}

Object.assign(window, {
  Phone, PhoneStatus, AppBar, TopHero,
  BottomNav, MemberStudentNav, LeaderNav, AdminNav,
  Avatar, Badge, Btn, BottomBar,
  SubTabs, Segments, SectionNav, Fab, SectH, EmptyState,
  VideoFrame, Field, Input, Textarea, Select, ChoiceGroup,
});

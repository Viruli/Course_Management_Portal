// screens-auth.jsx — Onboarding, sign-in, sign-up, forgot password

// 1. First-launch / Language picker
function ScreenLanguage() {
  const langs = [
    { code: 'EN', name: 'English', sub: 'English', active: true },
    { code: 'සි', name: 'සිංහල', sub: 'Sinhala' },
    { code: 'த', name: 'தமிழ்', sub: 'Tamil' },
  ];
  return (
    <Phone>
      <div style={{ padding: '28px 20px 20px', textAlign: 'center' }}>
        <div className="tccr-mark tccr-mark--xl" style={{ margin: '8px auto 18px' }}></div>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 26, color: 'var(--color-primary)', letterSpacing: '-0.01em' }}>TCCR</div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', marginTop: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>The Christian Centre Rathmalana</div>
      </div>
      <div className="px" style={{ marginTop: 8 }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: 'var(--color-primary)', margin: '0 0 6px', letterSpacing: '-0.01em' }}>
          Choose your <span style={{ color: 'var(--color-accent)', WebkitTextStroke: '0.5px var(--color-primary)' }}>language</span>
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 16px' }}>
          You can change this later in Profile.
        </p>
        <div className="list-card">
          {langs.map((l, i) => (
            <div key={i} className="row" style={{ background: l.active ? 'rgba(188,233,85,0.18)' : undefined }}>
              <div className="ico-tile" style={{ background: l.active ? 'var(--color-accent)' : undefined, color: 'var(--color-primary)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{l.code}</div>
              <div className="grow">
                <div className="title">{l.name}</div>
                <div className="sub">{l.sub}</div>
              </div>
              {l.active
                ? <Ico name="checkCircle" size={20} color="var(--color-primary)" stroke={2} />
                : <Ico name="chevronRight" size={18} color="var(--color-body-green)" />}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 18 }}>
          <Btn full kind="primary" icon="arrowRight" data-nav-to="welcome">Continue</Btn>
        </div>
      </div>
    </Phone>
  );
}

// 2. Welcome / value-prop carousel
function ScreenWelcome() {
  return (
    <Phone dark>
      <div style={{ padding: '20px 20px 0', color: '#fff' }}>
        <div className="row-flex" style={{ marginBottom: 20 }}>
          <span className="tccr-mark"></span>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16, color: '#fff' }}>TCCR</span>
          <div className="spacer" />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Skip</span>
        </div>
        <div style={{ aspectRatio: '4/3', borderRadius: 20, background: 'radial-gradient(circle at 30% 30%, rgba(188,233,85,0.18), transparent 60%), #152A24', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 18, marginBottom: 24, border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="tccr-mark tccr-mark--xl" style={{ width: 120, height: 120 }}></div>
        </div>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 28, lineHeight: 1.15, color: '#fff', margin: '0 0 10px', letterSpacing: '-0.01em' }}>
          Welcome to <span style={{ color: 'var(--color-accent)' }}>TCCR.</span>
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, lineHeight: 1.55, color: 'rgba(255,255,255,0.7)', margin: '0 0 28px' }}>
          Your home for cell groups, Bible School learning, and growing in community — all in one place.
        </p>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 24 }}>
          <span style={{ width: 22, height: 4, background: 'var(--color-accent)', borderRadius: 2 }} />
          <span style={{ width: 6, height: 4, background: 'rgba(255,255,255,0.25)', borderRadius: 2 }} />
          <span style={{ width: 6, height: 4, background: 'rgba(255,255,255,0.25)', borderRadius: 2 }} />
        </div>
        <Btn full kind="accent" data-nav-to="signup">Get started</Btn>
        <div style={{ textAlign: 'center', marginTop: 16, fontFamily: 'var(--font-body)', fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
          Have an account? <span data-nav-to="signin" style={{ color: 'var(--color-accent)', fontWeight: 700 }}>Sign in</span>
        </div>
      </div>
    </Phone>
  );
}

// 3. Sign In
function ScreenSignIn() {
  return (
    <Phone>
      <AppBar back title="Sign in" />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 28, color: 'var(--color-primary)', margin: '8px 0 6px', letterSpacing: '-0.01em' }}>
          Welcome <span style={{ color: 'var(--color-accent)', WebkitTextStroke: '0.5px var(--color-primary)' }}>back.</span>
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 22px' }}>
          Sign in to TCCR to continue.
        </p>

        <Field label="Email">
          <input className="input" type="email" placeholder="you@example.com" defaultValue="ruwan@gmail.com" />
        </Field>

        <Field label="Password">
          <div style={{ position: 'relative' }}>
            <input className="input" type="password" placeholder="Your password" defaultValue="••••••••" style={{ paddingRight: 40 }} />
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-body-green)' }}><Ico name="eye" size={18} /></span>
          </div>
        </Field>

        <div style={{ textAlign: 'right', marginTop: -6, marginBottom: 18 }}>
          <span data-nav-to="forgot" style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 13, color: 'var(--color-primary)' }}>Forgot?</span>
        </div>

        <Btn full kind="primary" data-nav-to="m-home">Sign in</Btn>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '20px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--color-stroke)' }} />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>or continue with</span>
          <div style={{ flex: 1, height: 1, background: 'var(--color-stroke)' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn btn--secondary" data-nav-to="m-home" style={{ background: '#fff' }}>
            <Ico name="apple" size={16} stroke={0} fill="currentColor" /> Apple
          </button>
          <button className="btn btn--secondary" data-nav-to="m-home" style={{ background: '#fff' }}>
            <Ico name="google" size={16} stroke={0} fill="#4285F4" color="#4285F4" /> Google
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 24, fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)' }}>
          New to TCCR? <span data-nav-to="signup" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Create account</span>
        </div>
      </div>
    </Phone>
  );
}

// 4. Sign Up (member)
function ScreenSignUp() {
  return (
    <Phone>
      <AppBar back title="Create account" />
      <div className="px" style={{ paddingTop: 12, paddingBottom: 24 }}>
        <div className="field-row">
          <Field label="First name"><input className="input" placeholder="Ruwan" /></Field>
          <Field label="Last name"><input className="input" placeholder="Perera" /></Field>
        </div>
        <Field label="Email"><input className="input" placeholder="you@example.com" /></Field>
        <Field label="Password" hint="At least 8 characters with one number.">
          <input className="input" type="password" placeholder="Choose a password" />
        </Field>

        <Field label="Confirm password">
          <input className="input" type="password" placeholder="Re-enter your password" />
        </Field>

        <div className="row-flex" style={{ marginTop: 8, marginBottom: 16, alignItems: 'flex-start' }}>
          <span style={{ width: 18, height: 18, border: '1.5px solid var(--color-primary)', borderRadius: 4, background: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)', flexShrink: 0, marginTop: 2 }}><Ico name="check" size={12} stroke={3} /></span>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', lineHeight: 1.45 }}>
            I agree to TCCR's <b style={{ color: 'var(--color-primary)' }}>Terms</b> and <b style={{ color: 'var(--color-primary)' }}>Privacy Policy</b>.
          </span>
        </div>

        <Btn full kind="primary" data-nav-to="m-home">Create account</Btn>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--color-stroke)' }} />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--color-body-green)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>or</span>
          <div style={{ flex: 1, height: 1, background: 'var(--color-stroke)' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn btn--secondary" data-nav-to="m-home"><Ico name="apple" size={16} stroke={0} fill="currentColor" /> Apple</button>
          <button className="btn btn--secondary" data-nav-to="m-home"><Ico name="google" size={16} stroke={0} fill="#4285F4" color="#4285F4" /> Google</button>
        </div>
      </div>
    </Phone>
  );
}

// 5. Forgot Password
function ScreenForgot() {
  return (
    <Phone>
      <AppBar back title="Reset password" />
      <div className="px" style={{ paddingTop: 16, paddingBottom: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--color-light-gray)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', marginBottom: 16 }}>
          <Ico name="key" size={28} />
        </div>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 22, color: 'var(--color-primary)', margin: '0 0 6px', letterSpacing: '-0.01em' }}>
          Forgot your <span style={{ color: 'var(--color-accent)', WebkitTextStroke: '0.5px var(--color-primary)' }}>password?</span>
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-body-green)', margin: '0 0 22px', lineHeight: 1.5 }}>
          Enter the email tied to your TCCR account. We'll send you a link to set a new password.
        </p>

        <Field label="Email"><input className="input" placeholder="you@example.com" defaultValue="ruwan@gmail.com" /></Field>

        <Btn full kind="primary" icon="send" data-nav-to="signin">Send reset link</Btn>

        <div className="card" style={{ marginTop: 22, background: 'var(--color-info-bg)', borderColor: '#BFE5F1', display: 'flex', gap: 10 }}>
          <Ico name="alertCircle" size={18} color="var(--color-info)" />
          <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--color-body-green)', lineHeight: 1.5 }}>
            <b style={{ color: 'var(--color-info)' }}>Tip.</b> If you signed up with Apple or Google, use that sign-in option instead.
          </div>
        </div>
      </div>
    </Phone>
  );
}

Object.assign(window, { ScreenLanguage, ScreenWelcome, ScreenSignIn, ScreenSignUp, ScreenForgot });

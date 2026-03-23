import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, TrendingUp, Globe2, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store';

const PERKS = [
  { icon: TrendingUp,  title: '₱50,000 virtual balance', desc: 'Start trading from day one',        color: '#d97706' },
  { icon: Globe2,      title: 'Real-time grain indices',  desc: '6 global commodity markets',        color: '#2563eb' },
  { icon: ShieldCheck, title: 'Zero financial risk',      desc: 'Paper trading, full experience',    color: '#16a34a' },
];

const inputStyle = (hasError: boolean, focused: boolean): React.CSSProperties => ({
  width: '100%', background: '#fff',
  border: `1.5px solid ${hasError ? '#fca5a5' : focused ? '#1a1a0e' : '#e2e2d0'}`,
  borderRadius: 14, padding: '14px 16px', fontSize: 14, color: '#1a1a0e',
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)', fontFamily: '"DM Sans", system-ui, sans-serif',
});

export const RegisterPage: React.FC = () => {
  const navigate     = useNavigate();
  const { register } = useAuthStore();
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState<Record<string, string>>({});
  const [focused, setFocused] = useState<Record<string, boolean>>({});
  const [in_,     setIn]      = useState(false);

  useEffect(() => { requestAnimationFrame(() => setIn(true)); }, []);

  const f = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm(v => ({ ...v, [k]: e.target.value }));
      setErrors(v => ({ ...v, [k]: '' }));
    },
    onFocus: () => setFocused(v => ({ ...v, [k]: true })),
    onBlur:  () => setFocused(v => ({ ...v, [k]: false })),
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim())              e.name     = 'Name is required.';
    if (!form.email.includes('@'))      e.email    = 'Enter a valid email.';
    if (form.password.length < 8)       e.password = 'At least 8 characters.';
    if (form.password !== form.confirm) e.confirm  = 'Passwords do not match.';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const ok = await register(form.name, form.email, form.password);
    setLoading(false);
    if (ok) navigate('/dashboard');
  };

  const strength = form.password.length === 0 ? 0 : form.password.length < 8 ? 1 : form.password.length < 12 ? 2 : 3;
  const sColor   = ['', '#dc2626', '#d97706', '#16a34a'][strength];
  const sLabel   = ['', 'Weak', 'Fair', 'Strong'][strength];

  const FieldErr = ({ k }: { k: string }) => errors[k]
    ? <p style={{ fontSize: 12, color: '#dc2626', margin: '6px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
        <AlertCircle size={11} />{errors[k]}
      </p>
    : null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: '"DM Sans", system-ui, sans-serif', background: '#fafaf7' }}>

      {/* ── Left: Form ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative', overflowY: 'auto' }}>

        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 20% 15%, rgba(217,119,6,0.05) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 80% 85%, rgba(22,163,74,0.03) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ width: '100%', maxWidth: 400, opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateY(20px)', transition: 'all 0.6s ease 0.1s', position: 'relative' }}>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
            <div style={{ width: 34, height: 34, background: '#1a1a0e', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
              <span style={{ fontSize: 14 }}>🌾</span>
            </div>
            <span style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: 17, color: '#1a1a0e' }}>GrainEx</span>
          </div>

          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: 30, color: '#1a1a0e', lineHeight: 1.15, letterSpacing: '-0.02em', margin: '0 0 10px' }}>Create your account</h2>
            <p style={{ color: '#9a9a70', fontSize: 14, margin: 0 }}>Start with ₱50,000 in virtual funds. Free forever.</p>
          </div>

          {/* Mobile perks */}
          <div className="lg:hidden" style={{ background: '#f4f4ec', borderRadius: 16, padding: '16px 18px', marginBottom: 28, border: '1px solid #e8e8d4' }}>
            {PERKS.map(({ icon: Icon, title, color }) => (
              <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                <Icon size={14} color={color} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: '#5a5a40' }}>{title}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>

            {/* Name */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Full Name</label>
              <input type="text" {...f('name')} placeholder="John Smith" autoComplete="name"
                style={inputStyle(!!errors.name, !!focused.name)} />
              <FieldErr k="name" />
            </div>

            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Email address</label>
              <input type="email" {...f('email')} placeholder="you@example.com" autoComplete="email"
                style={inputStyle(!!errors.email, !!focused.email)} />
              <FieldErr k="email" />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} {...f('password')} placeholder="Min. 8 characters" autoComplete="new-password"
                  style={{ ...inputStyle(!!errors.password, !!focused.password), paddingRight: 48 }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#b0b090', display: 'flex', padding: 2 }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                  <div style={{ flex: 1, display: 'flex', gap: 4 }}>
                    {[1,2,3].map(i => (
                      <div key={i} style={{ flex: 1, height: 3, borderRadius: 4, background: strength >= i ? sColor : '#e8e8d4', transition: 'background 0.25s' }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: sColor, width: 38, textAlign: 'right', transition: 'color 0.25s' }}>{sLabel}</span>
                </div>
              )}
              <FieldErr k="password" />
            </div>

            {/* Confirm */}
            <div style={{ marginBottom: 8 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input type="password" {...f('confirm')} placeholder="Repeat password" autoComplete="new-password"
                  style={{
                    ...inputStyle(!!errors.confirm, !!focused.confirm),
                    paddingRight: 48,
                    borderColor: form.confirm && form.confirm === form.password ? '#16a34a' : errors.confirm ? '#fca5a5' : focused.confirm ? '#1a1a0e' : '#e2e2d0',
                  }} />
                {form.confirm && form.confirm === form.password && (
                  <CheckCircle2 size={16} color="#16a34a" style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }} />
                )}
              </div>
              <FieldErr k="confirm" />
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: 15, borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(160deg, #242418 0%, #1a1a0e 100%)', color: '#fff',
              fontSize: 14, fontWeight: 600, marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 4px 16px rgba(26,26,14,0.22), inset 0 1px 0 rgba(255,255,255,0.06)',
              opacity: loading ? 0.6 : 1, transition: 'all 0.2s', letterSpacing: '0.01em',
            }}>
              {loading ? <><Loader2 size={15} className="animate-spin" /><span>Creating account…</span></> : <span>Create Account</span>}
            </button>
          </form>

          <p style={{ fontSize: 11, color: '#b8b8a0', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
            By signing up you agree to our{' '}
            <span style={{ color: '#9a9a70', cursor: 'pointer', fontWeight: 600 }}>Terms</span>
            {' '}&{' '}
            <span style={{ color: '#9a9a70', cursor: 'pointer', fontWeight: 600 }}>Privacy Policy</span>.
          </p>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#9a9a70', marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#1a1a0e', fontWeight: 700, textDecoration: 'none', borderBottom: '1px solid #c8c890' }}>Sign in</Link>
          </p>
        </div>
      </div>

      {/* ── Right: Visual ── */}
      <div className="hidden lg:flex" style={{ width: '44%', background: '#111209', position: 'relative', overflow: 'hidden', flexDirection: 'column', justifyContent: 'center', padding: '56px 52px', flexShrink: 0 }}>

        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 80% 20%, rgba(180,120,0,0.15) 0%, transparent 65%), radial-gradient(ellipse 50% 50% at 20% 80%, rgba(15,80,30,0.1) 0%, transparent 65%)' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '72px 72px' }} />

        <div style={{ position: 'relative', opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateX(16px)', transition: 'all 0.7s ease 0.2s' }}>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.2)', borderRadius: 100, padding: '6px 14px', marginBottom: 32 }}>
            <CheckCircle2 size={12} color="#d97706" />
            <span style={{ color: '#d97706', fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: '"JetBrains Mono", monospace' }}>Free to join</span>
          </div>

          <h3 style={{ fontFamily: '"Playfair Display", serif', fontWeight: 500, fontSize: 40, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', margin: '0 0 16px' }}>
            Everything you<br />need to{' '}
            <em style={{ fontStyle: 'italic', color: '#d97706' }}>trade smarter.</em>
          </h3>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, lineHeight: 1.7, maxWidth: 280, margin: '0 0 44px' }}>
            Build your trading skills with virtual capital. No risk, full market experience.
          </p>

          {/* Perk cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PERKS.map(({ icon: Icon, title, desc, color }, i) => (
              <div key={title} style={{
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 18px',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16,
                opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateX(20px)',
                transition: `all 0.6s ease ${0.3 + i * 0.08}s`,
              }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}18`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} color={color} />
                </div>
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: 600, margin: '0 0 2px', lineHeight: 1.2 }}>{title}</p>
                  <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, margin: 0 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 40, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ color: 'rgba(255,255,255,0.18)', fontSize: 13, lineHeight: 1.7, fontStyle: 'italic', fontFamily: '"Playfair Display", serif', margin: '0 0 8px' }}>
              "The best way to learn commodity trading without real financial risk."
            </p>
            <p style={{ color: 'rgba(255,255,255,0.12)', fontSize: 10, fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>GrainEx Education Team</p>
          </div>
        </div>
      </div>
    </div>
  );
};
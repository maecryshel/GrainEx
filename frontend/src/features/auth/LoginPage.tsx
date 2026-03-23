import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/store';

const TICKER = [
  { sym: 'WHEAT', price: '587.25', change: '+1.45%', up: true },
  { sym: 'CORN',  price: '448.75', change: '-1.16%', up: false },
  { sym: 'RICE',  price: '16.84',  change: '+1.94%', up: true },
  { sym: 'SOY',   price: '1,124.5',change: '+1.33%', up: true },
  { sym: 'OATS',  price: '312.50', change: '+0.88%', up: true },
  { sym: 'BARL',  price: '198.22', change: '-0.61%', up: false },
];

export const LoginPage: React.FC = () => {
  const navigate  = useNavigate();
  const { login } = useAuthStore();
  const [email,    setEmail]   = useState('');
  const [password, setPw]      = useState('');
  const [showPw,   setShowPw]  = useState(false);
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');
  const [in_,      setIn]      = useState(false);

  useEffect(() => { requestAnimationFrame(() => setIn(true)); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setError(''); setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) navigate('/dashboard');
    else setError('Invalid credentials. Please try again.');
  };

  const demo = async () => {
    setLoading(true);
    const ok = await login('demo@grainex.com', 'demo1234');
    setLoading(false);
    if (ok) navigate('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: '"DM Sans", system-ui, sans-serif', background: '#fafaf7' }}>

      {/* ── Left panel ── */}
      <div style={{
        width: '50%', background: '#111209', position: 'relative',
        overflow: 'hidden', display: 'none', flexDirection: 'column',
        justifyContent: 'space-between', padding: '56px 52px',
      }} className="hidden lg:flex lg:flex-col">

        {/* Atmosphere */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 10% 20%, rgba(180,120,0,0.12) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 90% 80%, rgba(15,80,30,0.1) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '72px 72px' }} />

        {/* Logo */}
        <div style={{ position: 'relative', opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateY(-8px)', transition: 'all 0.6s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(217,119,6,0.15)', border: '1px solid rgba(217,119,6,0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 16 }}>🌾</span>
            </div>
            <div>
              <p style={{ color: '#fff', fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: 18, lineHeight: 1, margin: 0 }}>GrainEx</p>
              <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', margin: '3px 0 0', fontFamily: '"JetBrains Mono", monospace' }}>Indices Platform</p>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div style={{ position: 'relative', opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateY(16px)', transition: 'all 0.7s ease 0.1s' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(217,119,6,0.1)', border: '1px solid rgba(217,119,6,0.2)', borderRadius: 100, padding: '6px 14px', marginBottom: 28 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#d97706', display: 'inline-block' }} className="animate-pulse" />
            <span style={{ color: '#d97706', fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: '"JetBrains Mono", monospace' }}>Live Markets</span>
          </div>
          <h1 style={{ fontFamily: '"Playfair Display", serif', fontWeight: 500, fontSize: 46, color: '#fff', lineHeight: 1.08, letterSpacing: '-0.02em', margin: '0 0 20px' }}>
            The world's<br />
            <em style={{ fontStyle: 'italic', color: '#d97706' }}>grain markets,</em><br />
            unified.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 15, lineHeight: 1.7, maxWidth: 300, margin: 0 }}>
            Track commodity indices, simulate trades, and analyze global market intelligence in one platform.
          </p>
        </div>

        {/* Ticker */}
        <div style={{ position: 'relative', opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateY(16px)', transition: 'all 0.7s ease 0.2s' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(255,255,255,0.08), transparent)' }} />
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 9, fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Current Indices</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(270deg, rgba(255,255,255,0.08), transparent)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {TICKER.map(t => (
              <div key={t.sym} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 2, height: 20, borderRadius: 4, background: t.up ? '#16a34a' : '#dc2626', opacity: 0.8 }} />
                  <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10, fontFamily: '"JetBrains Mono", monospace', fontWeight: 700, letterSpacing: '0.1em' }}>{t.sym}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontFamily: '"JetBrains Mono", monospace', margin: 0, fontVariantNumeric: 'tabular-nums' }}>₱{t.price}</p>
                  <p style={{ color: t.up ? '#4ade80' : '#f87171', fontSize: 10, fontWeight: 700, margin: 0, fontFamily: '"JetBrains Mono", monospace' }}>{t.change}</p>
                </div>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.1)', fontSize: 9, fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 12 }}>Simulated for educational use</p>
        </div>
      </div>

      {/* ── Right panel: Form ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 80% 20%, rgba(217,119,6,0.04) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(22,163,74,0.03) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ width: '100%', maxWidth: 400, opacity: in_ ? 1 : 0, transform: in_ ? 'none' : 'translateY(20px)', transition: 'all 0.6s ease 0.15s', position: 'relative' }}>

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}>
            <div style={{ width: 34, height: 34, background: '#1a1a0e', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 14 }}>🌾</span>
            </div>
            <span style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: 17, color: '#1a1a0e' }}>GrainEx</span>
          </div>

          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontWeight: 600, fontSize: 30, color: '#1a1a0e', lineHeight: 1.15, letterSpacing: '-0.02em', margin: '0 0 10px' }}>Welcome back</h2>
            <p style={{ color: '#9a9a70', fontSize: 14, margin: 0, lineHeight: 1.5 }}>Sign in to your trading account to continue.</p>
          </div>

          <form onSubmit={submit}>
            {/* Email */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Email address</label>
              <input type="email" value={email} autoComplete="email"
                onChange={e => { setEmail(e.target.value); setError(''); }}
                placeholder="you@example.com"
                style={{ width: '100%', background: '#fff', border: `1.5px solid ${error && !email ? '#fca5a5' : '#e2e2d0'}`, borderRadius: 14, padding: '14px 16px', fontSize: 14, color: '#1a1a0e', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                onFocus={e => { e.target.style.borderColor = '#1a1a0e'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e2d0'; }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: '#6b6b50', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Password</label>
                <button type="button" style={{ fontSize: 12, color: '#9a9a44', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Forgot password?</button>
              </div>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} value={password} autoComplete="current-password"
                  onChange={e => { setPw(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  style={{ width: '100%', background: '#fff', border: '1.5px solid #e2e2d0', borderRadius: 14, padding: '14px 48px 14px 16px', fontSize: 14, color: '#1a1a0e', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                  onFocus={e => { e.target.style.borderColor = '#1a1a0e'; }}
                  onBlur={e => { e.target.style.borderColor = '#e2e2d0'; }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#b0b090', padding: 2, display: 'flex' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '10px 14px', marginBottom: 16 }}>
                <AlertCircle size={13} color="#dc2626" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 500 }}>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '15px', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(160deg, #242418 0%, #1a1a0e 100%)',
              color: '#fff', fontSize: 14, fontWeight: 600, marginTop: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 4px 16px rgba(26,26,14,0.22), inset 0 1px 0 rgba(255,255,255,0.06)',
              opacity: loading ? 0.6 : 1, transition: 'all 0.2s', letterSpacing: '0.01em',
            }}>
              {loading ? <><Loader2 size={15} className="animate-spin" /><span>Signing in…</span></> : <span>Sign In</span>}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#ebebdf' }} />
            <span style={{ fontSize: 11, color: '#b8b8a0', fontWeight: 500, letterSpacing: '0.05em' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#ebebdf' }} />
          </div>

          {/* Demo */}
          <button onClick={demo} disabled={loading} style={{
            width: '100%', padding: '14px', borderRadius: 14, cursor: loading ? 'not-allowed' : 'pointer',
            background: '#fff', border: '1.5px solid #e2e2d0', color: '#1a1a0e',
            fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)', transition: 'all 0.2s',
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#c8c8a0'; (e.currentTarget as HTMLButtonElement).style.background = '#fafaf4'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e2e2d0'; (e.currentTarget as HTMLButtonElement).style.background = '#fff'; }}>
            {loading ? <><Loader2 size={15} className="animate-spin" /><span>Loading…</span></> : <><span style={{ fontSize: 17, lineHeight: 1 }}>🌾</span><span>Continue with Demo</span></>}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#9a9a70', marginTop: 28 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#1a1a0e', fontWeight: 700, textDecoration: 'none', borderBottom: '1px solid #c8c890' }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
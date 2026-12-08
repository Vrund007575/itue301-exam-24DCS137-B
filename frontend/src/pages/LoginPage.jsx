import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          setError('');
          setSubmitting(true);
          try {
            const res = await fetch(`${API_URL}/api/v1/auth/google`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();
            if (!res.ok) {
              setError(data.message || 'Google sign-in failed.');
              return;
            }
            login(data.user, data.token);
            navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
          } catch {
            setError('Unable to complete Google sign-in.');
          } finally {
            setSubmitting(false);
          }
        },
      });

      const containerWidth = googleBtnRef.current.parentElement?.clientWidth || 380;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: Math.min(400, Math.max(260, containerWidth)),
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
  }, [login, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const body = isRegister ? { name, email, password, phone } : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      if (isRegister) {
        setSuccessMsg('Patient account created! Please sign in below.');
        setIsRegister(false);
        return;
      }

      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch {
      setError('Unable to reach MediSlot server. Ensure backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-grid">
      <section className="auth-hero">
        <div>
          <span className="hero-pill">MULTI-SPECIALITY CLINIC PLATFORM</span>
          <h1>MediSlot Clinic Portal</h1>
          <p style={{ opacity: 0.92 }}>
            Book in-person or video consultations with zero double-bookings, instant fee
            calculation in INR, and live status tracking.
          </p>
        </div>

        <div className="demo-box">
          <strong>Seeded Demo Accounts</strong>
          <div style={{ marginTop: '6px' }}>Patient: patient@medislot.com / password123</div>
          <div>Doctor: doctor@medislot.com / password123</div>
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginBottom: '6px' }}>{isRegister ? 'Register Patient' : 'Sign In'}</h2>
        <p className="page-subtitle" style={{ marginBottom: '18px' }}>
          {isRegister
            ? 'Create your patient account to book clinic visits.'
            : 'Access your bookings or doctor consultation console.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">10-Digit Phone</label>
                <input
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  pattern="\d{10}"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            margin: '18px 0',
            color: 'var(--text-muted)',
            fontSize: '0.78rem',
            fontWeight: 700,
          }}
        >
          <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          <span>OR</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
        </div>

        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
          {GOOGLE_CLIENT_ID ? (
            <div ref={googleBtnRef} />
          ) : (
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={() =>
                setError(
                  'Add VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env to enable Google Sign-In.'
                )
              }
            >
              Continue with Google
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ width: '100%', borderStyle: 'dashed' }}
            onClick={() => {
              setIsRegister((prev) => !prev);
              setError('');
              setSuccessMsg('');
            }}
          >
            {isRegister ? 'Already have an account? Sign In' : 'New patient? Register here'}
          </button>
        </div>
      </section>
    </div>
  );
}
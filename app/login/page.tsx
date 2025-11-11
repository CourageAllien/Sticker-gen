'use client';

import { useState } from 'react';
import { db } from '@/lib/instantdb/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await db.auth.sendMagicCode({ email });
      setStep('code');
    } catch (err: any) {
      setError(err.body?.message || err.message || 'Failed to send magic code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await db.auth.signInWithMagicCode({ email, code });
      router.push('/browse');
    } catch (err: any) {
      setError(err.body?.message || err.message || 'Failed to sign in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="app-main">
        <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem' }}>
          <div className="app-header" style={{ marginBottom: '2rem', borderRadius: 'var(--radius-lg)' }}>
            <div className="header-content">
              <h1 className="app-title">
                <span className="title-icon">✨</span>
                {step === 'email' ? 'Login' : 'Enter Code'}
              </h1>
            </div>
          </div>
          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="modal-form">
              {error && <div style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>{error}</div>}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="modal-input"
                required
              />
              <div className="modal-actions">
                <button type="submit" className="modal-btn primary" disabled={isLoading}>
                  {isLoading ? 'Sending...' : 'Send Magic Code'}
                </button>
              </div>
              <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                We'll send a code to your email to sign in
              </div>
              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <Link href="/signup" style={{ color: 'var(--primary-color)' }}>
                  Don't have an account? Sign up
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignIn} className="modal-form">
              {error && <div style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>{error}</div>}
              <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Code sent to: <strong>{email}</strong>
              </div>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="modal-input"
                required
                maxLength={6}
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => {
                    setStep('email');
                    setCode('');
                    setError('');
                  }}
                  disabled={isLoading}
                >
                  Back
                </button>
                <button type="submit" className="modal-btn primary" disabled={isLoading || code.length !== 6}>
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'CLUB_HEAD' ? '/head' : '/volunteer', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to authenticate');
        setIsLoading(false);
        return;
      }

      setUser(data.user);
      navigate(data.user.role === 'CLUB_HEAD' ? '/head' : '/volunteer', { replace: true });
    } catch {
      setErrorMessage('Network or server error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const selectDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-center items-center p-4 sm:p-6 text-stone-900">
      <div className="text-center mb-8 max-w-md">
        <div className="w-12 h-12 rounded-xl bg-navy-900 mx-auto flex items-center justify-center text-stone-50 font-serif font-bold text-xl shadow-subtle mb-3">
          H
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
          <span>Help Us to Help the Child</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
          HUHC Aspire
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Zero-Loss Teaching Continuity & Operations for University Volunteers
        </p>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-white border border-stone-200/80 rounded-xl shadow-card p-6 sm:p-8">
          <h2 className="text-lg font-serif font-bold text-stone-900 mb-1">Sign In to Workspace</h2>
          <p className="text-xs text-stone-500 mb-6">
            Access your teaching sessions, cohort schedules, and student handover records.
          </p>

          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@huhc.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4 text-stone-400" />}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4 text-stone-400" />}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Workspace
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                1-Click Demo Profiles
              </span>
              <span className="text-[11px] text-stone-500 font-mono">Development Sandbox</span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => selectDemoAccount('head@huhc.org', 'password123')}
                className="w-full p-2.5 text-left rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-100 transition-colors flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-stone-200/80 text-stone-800 flex items-center justify-center font-bold text-xs">
                    H
                  </div>
                  <div>
                    <span className="font-medium text-stone-900 block">Club Head (Operations Lead)</span>
                    <span className="text-stone-500 text-[11px] font-mono">head@huhc.org</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-stone-600 group-hover:text-stone-900">
                  Select →
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('monday.vol@huhc.org', 'password123')}
                className="w-full p-2.5 text-left rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-100 transition-colors flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-stone-200/80 text-stone-800 flex items-center justify-center font-bold text-xs">
                    P
                  </div>
                  <div>
                    <span className="font-medium text-stone-900 block">Monday Volunteer (Priya)</span>
                    <span className="text-stone-500 text-[11px] font-mono">monday.vol@huhc.org</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-stone-600 group-hover:text-stone-900">
                  Select →
                </span>
              </button>

              <button
                type="button"
                onClick={() => selectDemoAccount('tuesday.vol@huhc.org', 'password123')}
                className="w-full p-2.5 text-left rounded-lg border border-stone-200 bg-stone-50/70 hover:bg-stone-100 transition-colors flex items-center justify-between text-xs group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-md bg-stone-200/80 text-stone-800 flex items-center justify-center font-bold text-xs">
                    R
                  </div>
                  <div>
                    <span className="font-medium text-stone-900 block">Tuesday Volunteer (Rohan)</span>
                    <span className="text-stone-500 text-[11px] font-mono">tuesday.vol@huhc.org</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-stone-600 group-hover:text-stone-900">
                  Select →
                </span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-stone-500 mt-6 flex items-center justify-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-stone-400" />
          <span>Foundational (Nursery, LKG, UKG) & Classes 1–10 • CBSE & UP Board</span>
        </p>
      </div>
    </div>
  );
}

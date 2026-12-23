import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const returnPath = user ? (user.role === 'CLUB_HEAD' ? '/head' : '/volunteer') : '/login';

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-8 rounded-xl border border-stone-200/80 shadow-card">
        <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-600 mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-serif font-bold text-slate-900 mb-2">Access Restricted</h1>
        <p className="text-xs sm:text-sm text-stone-600 mb-6 leading-relaxed">
          You do not have permission to access administrative Club Head functions. Please return to your authorized dashboard.
        </p>
        <Link to={returnPath}>
          <Button variant="primary" size="md" icon={<ArrowLeft className="w-4 h-4" />}>
            Return to Authorized Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}

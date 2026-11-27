"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, User, AlertCircle } from 'lucide-react';
import { useLoginMutation } from '@/store/apiSlice';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (sessionStorage.getItem('admin_authenticated') === 'true') {
        router.push('/dashboard');
      }
    }
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();

    try {
      const response = await login({ username: cleanUsername, password: cleanPassword }).unwrap();
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('admin_authenticated', 'true');
        // Force page reload to ensure auth states refresh
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError(err?.data?.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F7FAFE] dark:bg-[#021329] px-4 py-12 transition-colors duration-300">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl border border-[#DCE8F6] dark:border-[#123361] bg-white dark:bg-[#051B38]/90 backdrop-blur-md shadow-xl shadow-[#041E42]/8 space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF]">
            <Lock size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#041E42] dark:text-white">Admin Portal Login</h1>
          <p className="text-xs text-[#526680] dark:text-slate-400">
            Enter your administrative credentials to manage portfolio items.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs font-semibold animate-slide-up">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          
          {/* Username */}
          <div className="space-y-1.5">
            <label htmlFor="username" className="text-xs font-bold text-[#526680] dark:text-slate-300">Username or Email</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User size={16} />
              </span>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 transition-colors"
                placeholder="Enter username or email"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-bold text-[#526680] dark:text-slate-300">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:bg-white dark:focus:bg-[#051B38] focus:border-[#0084FF] text-[#041E42] dark:text-slate-200 transition-colors"
                placeholder="Enter password"
              />
            </div>
          </div>

          {/* Login Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer hover:shadow-[#0084FF]/35 active:scale-99 transition-all disabled:opacity-50"
          >
            {isLoading ? 'Authenticating Admin...' : 'Authenticate Admin'}
          </button>
        </form>

        

      </div>
    </div>
  );
};

export default Login;

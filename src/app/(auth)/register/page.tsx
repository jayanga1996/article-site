'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { isApiError } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const startGoogle = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return setError('Google OAuth is not configured');
    const state = crypto.randomUUID();
    sessionStorage.setItem('oauth_state_google', state);
    const redirectUri = `${window.location.origin}/auth/callback/google`;
    const url =
      'https://accounts.google.com/o/oauth2/v2/auth' +
      `?client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code` +
      `&scope=${encodeURIComponent('openid email profile')}` +
      `&state=${encodeURIComponent(state)}` +
      `&prompt=${encodeURIComponent('select_account')}`;
    window.location.href = url;
  };

  const startLinkedIn = () => {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    if (!clientId) return setError('LinkedIn OAuth is not configured');
    const state = crypto.randomUUID();
    sessionStorage.setItem('oauth_state_linkedin', state);
    const redirectUri = `${window.location.origin}/auth/callback/linkedin`;
    const url =
      'https://www.linkedin.com/oauth/v2/authorization' +
      `?response_type=code` +
      `&client_id=${encodeURIComponent(clientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${encodeURIComponent(state)}` +
      `&scope=${encodeURIComponent('r_liteprofile r_emailaddress')}`;
    window.location.href = url;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <motion.div
      className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 bg-gradient-to-br from-zinc-50 via-blue-50 to-purple-50 dark:from-black dark:via-zinc-950 dark:to-purple-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background Elements */}
      <motion.div
        className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full opacity-10 blur-3xl"
        animate={{ y: [0, -40, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-zinc-100 dark:border-zinc-800"
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Join Us
            </h1>
            <p className="text-zinc-600 dark:text-zinc-300">
              Create an account and start sharing your stories
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            className="flex flex-col gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              if (!formData.username.trim()) return setError('Username is required');
              if (formData.password !== formData.confirmPassword) return setError('Passwords do not match');
              setSubmitting(true);
              try {
                await register(formData.username.trim(), formData.email.trim(), formData.password);
                router.push('/login');
              } catch (err: unknown) {
                if (isApiError(err) && err.data && typeof err.data === 'object') {
                  const data = err.data as Record<string, unknown>;
                  const username = Array.isArray(data.username) ? data.username[0] : null;
                  const email = Array.isArray(data.email) ? data.email[0] : null;
                  const password = Array.isArray(data.password) ? data.password[0] : null;
                  const detail = typeof data.detail === 'string' ? data.detail : null;
                  setError(
                    (typeof username === 'string' && username) ||
                      (typeof email === 'string' && email) ||
                      (typeof password === 'string' && password) ||
                      detail ||
                      'Registration failed'
                  );
                  return;
                }
                setError('Registration failed');
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {/* Username */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Username
              </label>
              <motion.input
                type="text"
                name="username"
                placeholder="your username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>

            {/* Email Input */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Email Address
              </label>
              <motion.input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>

            {/* Password Input */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Password
              </label>
              <motion.input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>

            {/* Confirm Password Input */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-zinc-900 dark:text-white mb-2">
                Confirm Password
              </label>
              <motion.input
                type="password"
                name="confirmPassword"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>

            {/* Submit Button */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-lg hover:shadow-xl transition-shadow disabled:opacity-70"
              >
                {submitting ? 'Creating…' : 'Create Account'}
              </button>
            </motion.div>

            {error && (
              <motion.div variants={itemVariants} className="text-sm text-red-600">
                {error}
              </motion.div>
            )}

            {/* Divider */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-4 my-2"
            >
              <div className="flex-1 h-px bg-zinc-300 dark:bg-zinc-700" />
              <span className="text-xs text-zinc-500">OR</span>
              <div className="flex-1 h-px bg-zinc-300 dark:bg-zinc-700" />
            </motion.div>

            {/* Social Signup */}
            <motion.div
              variants={itemVariants}
              className="flex gap-4"
            >
              <motion.button
                type="button"
                onClick={startGoogle}
                className="flex-1 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-medium text-sm"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Continue with Google
              </motion.button>
              <motion.button
                type="button"
                onClick={startLinkedIn}
                className="flex-1 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors font-medium text-sm"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Continue with LinkedIn
              </motion.button>
            </motion.div>
          </motion.form>

          {/* Footer */}
          <motion.p
            className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              Sign in
            </Link>
          </motion.p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

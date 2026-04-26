import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Briefcase, AlertCircle, Sparkles, Fingerprint, ShieldCheck } from 'lucide-react';

/* ───── Floating particles background ───── */
function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let particles = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      particles.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.offsetWidth) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.offsetHeight) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(147, 170, 255, ${p.opacity})`;
        ctx.fill();
      });
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(147, 170, 255, ${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ───── Floating label input ───── */
function FloatingInput({ icon: Icon, label, type = 'text', value, onChange, id, endContent, required }) {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const isFloating = focused || hasValue;

  return (
    <div className="relative group">
      <div className={`absolute start-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${focused ? 'text-primary-500' : 'text-surface-400'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        className={`
          w-full ps-12 ${endContent ? 'pe-12' : 'pe-4'} pt-6 pb-2 rounded-2xl
          bg-white/5 dark:bg-white/[0.03] backdrop-blur-md
          border-2 transition-all duration-300 outline-none text-white
          placeholder-transparent
          ${focused
            ? 'border-primary-500/60 shadow-[0_0_20px_rgba(92,124,250,0.15)] bg-white/[0.08]'
            : 'border-white/10 hover:border-white/20'
          }
        `}
        placeholder={label}
      />
      <label
        htmlFor={id}
        className={`
          absolute start-12 transition-all duration-200 pointer-events-none
          ${isFloating
            ? 'top-2 text-[10px] font-semibold text-primary-400'
            : 'top-1/2 -translate-y-1/2 text-sm text-surface-400'
          }
        `}
      >
        {label}
      </label>
      {endContent && (
        <div className="absolute end-4 top-1/2 -translate-y-1/2">
          {endContent}
        </div>
      )}
      {/* Animated bottom border */}
      <div className={`absolute bottom-0 start-4 end-4 h-[2px] rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-transform duration-300 origin-left ${focused ? 'scale-x-100' : 'scale-x-0'}`} />
    </div>
  );
}

/* ───── Main Login Component ───── */
export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const location = useLocation();
  const returnUrl = location.state?.from;
  const successMessage = location.state?.message;

  useEffect(() => {
    if (successMessage) {
      // You could also use toast from react-hot-toast if available, but a local state is simple
    }
  }, [successMessage]);

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      // If we have a return URL from ProtectedRoute, go there
      if (returnUrl) {
        navigate(returnUrl);
      } else if (!user.active_role) {
        navigate('/role-selection');
      } else {
        navigate(user.active_role === 'worker' ? '/worker-dashboard' : '/client-dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* ══════ Full-screen immersive background ══════ */}
      <div className="absolute inset-0 bg-[#080c1a]">
        <ParticleField />
        {/* Gradient orbs */}
        <div className="absolute top-0 start-0 w-[600px] h-[600px] bg-primary-600/8 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 end-0 w-[500px] h-[500px] bg-accent-500/6 rounded-full blur-[120px] translate-x-1/4 translate-y-1/4" />
        <div className="absolute top-1/3 end-1/4 w-[300px] h-[300px] bg-violet-500/5 rounded-full blur-[100px]" />
        {/* Mouse follow spotlight */}
        <div
          className="absolute w-[400px] h-[400px] rounded-full pointer-events-none transition-all duration-700 ease-out"
          style={{
            left: mousePos.x - 200,
            top: mousePos.y - 200,
            background: 'radial-gradient(circle, rgba(92,124,250,0.06) 0%, transparent 70%)',
          }}
        />
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.015]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }} />
      </div>

      {/* ══════ Left branding section (desktop) ══════ */}
      <div className="hidden lg:flex lg:w-[45%] relative z-10 items-center justify-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md px-12"
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-14">
            <motion.div
              whileHover={{ rotate: [0, -10, 10, 0] }}
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-2xl shadow-primary-500/30 relative"
            >
              <Briefcase className="w-7 h-7 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 animate-pulse-glow" />
            </motion.div>
            <span className="text-3xl font-display font-bold text-white">
              Worker<span className="gradient-text">Hub</span>
            </span>
          </Link>

          {/* Headline */}
          <h2 className="text-5xl font-display font-bold text-white mb-5 leading-tight">
            Welcome<br />
            <span className="gradient-text">Back</span> 👋
          </h2>
          <p className="text-surface-300 text-lg leading-relaxed mb-12">
            Sign in to manage your projects, connect with workers, and track your bookings in real-time.
          </p>

          {/* Trust indicators */}
          <div className="space-y-4">
            {[
              { icon: ShieldCheck, text: 'End-to-end encrypted', color: 'text-green-400' },
              { icon: Fingerprint, text: 'Biometric login ready', color: 'text-primary-400' },
              { icon: Sparkles, text: 'AI-powered matching', color: 'text-amber-400' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <span className="text-sm text-surface-300 font-medium">{item.text}</span>
              </motion.div>
            ))}
          </div>

          {/* Stats row */}
          <div className="mt-14 flex gap-6">
            {[
              { num: '10K+', label: 'Workers' },
              { num: '50K+', label: 'Jobs Done' },
              { num: '4.8★', label: 'Rating' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + i * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl font-bold text-white">{stat.num}</div>
                <div className="text-[10px] text-surface-500 uppercase tracking-wider">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ══════ Right form section ══════ */}
      <div className="flex-1 flex items-center justify-center relative z-10 px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, type: 'spring' }}
          className="w-full max-w-[440px]"
        >
          {/* Glass card */}
          <div className="relative rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-2xl p-8 md:p-10 shadow-2xl">
            {/* Animated gradient border glow */}
            <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-primary-500/20 via-transparent to-accent-500/20 -z-10 blur-sm" />

            {/* Mobile Logo */}
            <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">Worker<span className="gradient-text">Hub</span></span>
            </Link>

            <h1 className="text-2xl font-display font-bold text-white mb-1">Sign In</h1>
            <p className="text-surface-400 text-sm mb-8">
              Enter your credentials to access your account
            </p>

            {/* Demo Credentials */}

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-sm text-red-400"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
              {successMessage && !error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-5 p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-sm text-green-400"
                >
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  {successMessage}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              <FloatingInput
                id="login-email"
                icon={Mail}
                label={t('auth.email')}
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />

              <FloatingInput
                id="login-password"
                icon={Lock}
                label={t('auth.password')}
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                endContent={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-surface-400 hover:text-white transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              {/* Remember / Forgot */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative w-4 h-4">
                    <input type="checkbox" className="peer sr-only" />
                    <div className="w-4 h-4 rounded border border-white/20 peer-checked:bg-primary-500 peer-checked:border-primary-500 transition-all" />
                    <svg className="absolute top-0.5 start-0.5 w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 12 12">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className="text-surface-400 group-hover:text-surface-300 transition-colors">Remember me</span>
                </label>
                <button type="button" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                  {t('auth.forgotPassword')}
                </button>
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full relative py-4 rounded-2xl font-semibold text-white overflow-hidden group disabled:opacity-60"
              >
                {/* Animated gradient background */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 bg-[length:200%_100%] animate-gradient group-hover:shadow-lg group-hover:shadow-primary-500/25 transition-shadow" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 bg-[length:200%_100%] animate-gradient" />
                <span className="relative flex items-center justify-center gap-2">
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
              </motion.button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <span className="text-[11px] text-surface-500 uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  name: 'Google',
                  icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  ),
                },
                {
                  name: 'Apple',
                  icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  ),
                },
              ].map((provider, i) => (
                <motion.button
                  key={provider.name}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-2.5 py-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.15] text-white text-sm font-medium transition-all duration-200"
                >
                  {provider.icon}
                  {provider.name}
                </motion.button>
              ))}
            </div>

            {/* Bottom Link */}
            <p className="mt-8 text-center text-sm text-surface-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-primary-400 hover:text-primary-300 transition-colors">
                Create Account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

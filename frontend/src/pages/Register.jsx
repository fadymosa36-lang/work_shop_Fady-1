import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, ArrowLeft, Briefcase, AlertCircle, CheckCircle2, Sparkles, Shield } from 'lucide-react';

/* ───── Animated mesh background ───── */
function AnimatedMesh() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId, t = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      t += 0.003;
      for (let i = 0; i < 5; i++) {
        const x = canvas.offsetWidth * (0.2 + 0.15 * Math.sin(t + i * 1.5));
        const y = canvas.offsetHeight * (0.3 + 0.2 * Math.cos(t + i * 1.2));
        const r = 150 + 80 * Math.sin(t + i);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(92, 124, 250, ${0.04 + 0.02 * Math.sin(t + i)})`
          : `rgba(255, 152, 0, ${0.03 + 0.015 * Math.sin(t + i)})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

/* ───── Floating label input ───── */
function FloatingInput({ icon: Icon, label, type = 'text', value, onChange, id, endContent, required, error }) {
  const [focused, setFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const isFloating = focused || hasValue;

  return (
    <div className="relative">
      <div className={`absolute start-4 top-1/2 -translate-y-1/2 transition-colors z-10 ${error ? 'text-red-400' : focused ? 'text-primary-500' : 'text-surface-400'}`}>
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
          bg-white/[0.04] backdrop-blur-md
          border-2 transition-all duration-300 outline-none text-white placeholder-transparent
          ${error ? 'border-red-500/40'
            : focused ? 'border-primary-500/60 shadow-[0_0_20px_rgba(92,124,250,0.12)] bg-white/[0.07]'
            : 'border-white/10 hover:border-white/20'}
        `}
        placeholder={label}
      />
      <label
        htmlFor={id}
        className={`absolute start-12 transition-all duration-200 pointer-events-none
          ${isFloating ? 'top-2 text-[10px] font-semibold' : 'top-1/2 -translate-y-1/2 text-sm'}
          ${error ? 'text-red-400' : isFloating ? 'text-primary-400' : 'text-surface-400'}`}
      >
        {label}
      </label>
      {endContent && <div className="absolute end-4 top-1/2 -translate-y-1/2 z-10">{endContent}</div>}
      <div className={`absolute bottom-0 start-4 end-4 h-[2px] rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-transform duration-300 origin-left ${focused ? 'scale-x-100' : 'scale-x-0'}`} />
    </div>
  );
}

/* ───── Password strength meter ───── */
function PasswordStrength({ password }) {
  const getStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getStrength(password);
  const config = [
    { label: '', color: 'bg-surface-700', width: '0%' },
    { label: 'Weak', color: 'bg-red-500', width: '25%' },
    { label: 'Fair', color: 'bg-amber-500', width: '50%' },
    { label: 'Good', color: 'bg-emerald-500', width: '75%' },
    { label: 'Strong', color: 'bg-green-400', width: '90%' },
    { label: 'Excellent', color: 'bg-green-400', width: '100%' },
  ][strength];

  if (!password) return null;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-2">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] text-surface-400">Password strength</span>
        <span className={`text-[10px] font-semibold ${strength >= 3 ? 'text-green-400' : strength >= 2 ? 'text-amber-400' : 'text-red-400'}`}>
          {config.label}
        </span>
      </div>
      <div className="h-1 rounded-full bg-surface-700/50 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${config.color}`}
          initial={{ width: 0 }}
          animate={{ width: config.width }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </motion.div>
  );
}

/* ───── Main Register Component ───── */
export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = personal info, 2 = security
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const update = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleMouseMove = useCallback((e) => setMousePos({ x: e.clientX, y: e.clientY }), []);

  const canProceed = step === 1 ? formData.name && formData.email && formData.phone : formData.password && formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }
    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordsDontMatch') || 'Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setError(t('auth.passwordLength') || 'Password must be at least 6 characters');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await register(formData.name, formData.email, formData.password, formData.phone);
      // Removed auto-login logic, now we strictly route to login per user flow requirement
      navigate('/login', { state: { message: 'Registration successful! Please sign in.' } });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    'Access 10,000+ verified workers',
    'Book instantly, track in real-time',
    'Secure payments & money-back guarantee',
    'AI-powered skill matching',
    '24/7 customer support',
  ];

  return (
    <div className="min-h-screen flex relative overflow-hidden" onMouseMove={handleMouseMove}>
      {/* Background */}
      <div className="absolute inset-0 bg-[#080c1a]">
        <AnimatedMesh />
        <div className="absolute top-0 end-0 w-[600px] h-[600px] bg-accent-500/6 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 start-0 w-[500px] h-[500px] bg-primary-600/6 rounded-full blur-[120px]" />
        <div
          className="absolute w-[400px] h-[400px] rounded-full pointer-events-none transition-all duration-700 ease-out"
          style={{ left: mousePos.x - 200, top: mousePos.y - 200, background: 'radial-gradient(circle, rgba(92,124,250,0.05) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-0 opacity-[0.015]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }} />
      </div>

      {/* Left branding */}
      <div className="hidden lg:flex lg:w-[45%] relative z-10 items-center justify-center">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="max-w-md px-12">
          <Link to="/" className="flex items-center gap-3 mb-14">
            <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500 to-amber-600 flex items-center justify-center shadow-2xl shadow-accent-500/30">
              <Briefcase className="w-7 h-7 text-white" />
            </motion.div>
            <span className="text-3xl font-display font-bold text-white">Worker<span className="gradient-text">Hub</span></span>
          </Link>

          <h2 className="text-5xl font-display font-bold text-white mb-5 leading-tight">
            Join the<br />
            <span className="gradient-text">Future</span> 🚀
          </h2>
          <p className="text-surface-300 text-lg leading-relaxed mb-10">
            Create your account and start connecting with thousands of skilled professionals across the MENA region.
          </p>

          <div className="space-y-3">
            {benefits.map((text, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span className="text-sm text-surface-300">{text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center relative z-10 px-5 py-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-[440px]">
          <div className="relative rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-2xl p-8 md:p-10 shadow-2xl">
            <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-accent-500/20 via-transparent to-primary-500/20 -z-10 blur-sm" />

            {/* Mobile logo */}
            <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">Worker<span className="gradient-text">Hub</span></span>
            </Link>

            {/* Step indicator */}
            <div className="flex items-center gap-3 mb-8">
              <div className={`flex items-center gap-2 text-sm font-medium ${step === 1 ? 'text-primary-400' : 'text-green-400'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${step === 1 ? 'bg-primary-500/20 text-primary-300' : 'bg-green-500/20 text-green-300'}`}>
                  {step > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                </div>
                Profile
              </div>
              <div className={`flex-1 h-px ${step > 1 ? 'bg-green-500/40' : 'bg-white/10'}`} />
              <div className={`flex items-center gap-2 text-sm font-medium ${step === 2 ? 'text-primary-400' : 'text-surface-500'}`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${step === 2 ? 'bg-primary-500/20 text-primary-300' : 'bg-white/5 text-surface-500'}`}>
                  2
                </div>
                Security
              </div>
            </div>

            <h1 className="text-2xl font-display font-bold text-white mb-1">
              {step === 1 ? 'Create Account' : 'Secure Your Account'}
            </h1>
            <p className="text-surface-400 text-sm mb-7">
              {step === 1 ? 'Tell us about yourself' : 'Choose a strong password'}
            </p>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-sm text-red-400"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <FloatingInput id="reg-name" icon={User} label="Full Name" value={formData.name} onChange={(e) => update('name', e.target.value)} required />
                    <FloatingInput id="reg-email" icon={Mail} label="Email Address" type="email" value={formData.email} onChange={(e) => update('email', e.target.value)} required />
                    <FloatingInput id="reg-phone" icon={Phone} label="Phone Number" type="tel" value={formData.phone} onChange={(e) => update('phone', e.target.value)} required />
                  </motion.div>
                ) : (
                  <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <div>
                      <FloatingInput
                        id="reg-password"
                        icon={Lock}
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => update('password', e.target.value)}
                        required
                        endContent={
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-surface-400 hover:text-white transition-colors p-1">
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        }
                      />
                      <PasswordStrength password={formData.password} />
                    </div>
                    <FloatingInput id="reg-confirm" icon={Shield} label="Confirm Password" type={showPassword ? 'text' : 'password'} value={formData.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required error={formData.confirmPassword && formData.password !== formData.confirmPassword} />
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <p className="text-xs text-red-400 ps-1">Passwords don't match</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-3 mt-7">
                {step > 1 && (
                  <motion.button type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setStep(1)}
                    className="px-5 py-4 rounded-2xl border border-white/10 text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm font-medium"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </motion.button>
                )}
                <motion.button
                  type="submit"
                  disabled={!canProceed || isLoading}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex-1 relative py-4 rounded-2xl font-semibold text-white overflow-hidden group disabled:opacity-40"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 bg-[length:200%_100%] animate-gradient" />
                  <span className="relative flex items-center justify-center gap-2">
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {step === 1 ? 'Continue' : 'Create Account'}
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </motion.button>
              </div>
            </form>

            <p className="mt-8 text-center text-sm text-surface-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-primary-400 hover:text-primary-300 transition-colors">Sign In</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

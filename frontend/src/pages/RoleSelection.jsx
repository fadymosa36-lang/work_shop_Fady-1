import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getWorkerByUserId } from '../services/supabaseService';
import {
  Search, Briefcase, Calendar, Star, TrendingUp,
  Users, Wallet, ArrowRight, CheckCircle2, Sparkles
} from 'lucide-react';

const RoleCard = ({ type, isSelected, onSelect, onHover, isHovered, t }) => {
  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const isClient = type === 'client';

  const config = isClient ? {
    icon: Users,
    gradient: 'from-primary-500 via-primary-600 to-indigo-700',
    glowColor: 'rgba(92, 124, 250, 0.4)',
    bgGlow: 'bg-primary-500/20',
    iconBg: 'bg-primary-500/20',
    features: [
      { icon: Search, text: t('roleSelection.client.feature1') },
      { icon: Calendar, text: t('roleSelection.client.feature2') },
      { icon: Briefcase, text: t('roleSelection.client.feature3') },
      { icon: Star, text: t('roleSelection.client.feature4') },
    ],
    emoji: '👤',
  } : {
    icon: Briefcase,
    gradient: 'from-accent-500 via-orange-600 to-amber-700',
    glowColor: 'rgba(255, 152, 0, 0.4)',
    bgGlow: 'bg-accent-500/20',
    iconBg: 'bg-accent-500/20',
    features: [
      { icon: Users, text: t('roleSelection.worker.feature1') },
      { icon: Calendar, text: t('roleSelection.worker.feature2') },
      { icon: TrendingUp, text: t('roleSelection.worker.feature3') },
      { icon: Wallet, text: t('roleSelection.worker.feature4') },
    ],
    emoji: '🔧',
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / (rect.width / 2);
    const y = (e.clientY - centerY) / (rect.height / 2);
    setRotateX(-y * 12);
    setRotateY(x * 12);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    onHover(null);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: isClient ? 0.2 : 0.4, type: 'spring' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => onHover(type)}
      onClick={() => onSelect(type)}
      style={{
        transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.1s ease-out',
      }}
      className="cursor-pointer group"
    >
      <div
        className={`relative rounded-3xl border-2 transition-all duration-500 overflow-hidden ${
          isSelected
            ? `border-transparent shadow-2xl`
            : 'border-white/10 dark:border-surface-700/50 hover:border-white/20'
        }`}
        style={{
          boxShadow: isSelected ? `0 0 60px ${config.glowColor}, 0 20px 60px rgba(0,0,0,0.3)` :
                     isHovered ? `0 0 30px ${config.glowColor}, 0 10px 40px rgba(0,0,0,0.2)` : '',
        }}
      >
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-${isSelected ? '15' : '5'} group-hover:opacity-10 transition-opacity duration-500`} />
        
        {/* Glass effect */}
        <div className="relative bg-white/5 dark:bg-surface-800/40 backdrop-blur-xl p-8 md:p-10">
          {/* Selected checkmark */}
          <AnimatePresence>
            {isSelected && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                className="absolute top-5 end-5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg`}>
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Icon */}
          <motion.div
            animate={isHovered ? { scale: 1.1, rotate: [0, -5, 5, 0] } : { scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-xl text-4xl relative`}>
              {config.emoji}
              {/* Pulse ring */}
              {isSelected && (
                <motion.div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${config.gradient}`}
                  animate={{ scale: [1, 1.3], opacity: [0.5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </div>
          </motion.div>

          {/* Title & Description */}
          <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-3">
            {isClient ? t('roleSelection.client.title') : t('roleSelection.worker.title')}
          </h3>
          <p className="text-surface-300 mb-8 text-sm md:text-base">
            {isClient ? t('roleSelection.client.desc') : t('roleSelection.worker.desc')}
          </p>

          {/* Features */}
          <div className="space-y-3 mb-8">
            {config.features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (isClient ? 0.4 : 0.6) + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className={`w-8 h-8 rounded-lg ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <feature.icon className={`w-4 h-4 ${isClient ? 'text-primary-300' : 'text-accent-300'}`} />
                </div>
                <span className="text-sm text-surface-200 font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-4 rounded-xl font-semibold text-center flex items-center justify-center gap-2
              ${isSelected
                ? `bg-gradient-to-r ${config.gradient} text-white shadow-lg`
                : 'bg-white/10 text-white/80 hover:bg-white/15'
              } transition-all duration-300`}
          >
            {t('roleSelection.continue')}
            <ArrowRight className={`w-5 h-5 transition-transform ${isHovered ? 'translate-x-1' : ''}`} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default function RoleSelection() {
  const { t } = useTranslation();
  const { user, setActiveRole } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [hoveredRole, setHoveredRole] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [error, setError] = useState('');

  const handleSelect = async (role) => {
    setSelectedRole(role);
    setIsTransitioning(true);
    setError('');

    try {
      await setActiveRole(role);
      
      if (role === 'worker') {
        // Check if worker profile exists
        try {
          const workerProfile = await getWorkerByUserId(user?.id);
          if (!workerProfile) {
            navigate('/worker-registration');
            return;
          }
        } catch {
          navigate('/worker-registration');
          return;
        }
        navigate('/worker-dashboard');
      } else {
        navigate('/client-dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to switch role');
      setIsTransitioning(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950">
        {/* Animated orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 start-[10%] w-80 h-80 bg-primary-500/15 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute bottom-20 end-[10%] w-96 h-96 bg-accent-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-400/5 rounded-full blur-3xl"
        />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Transition overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`fixed inset-0 z-50 ${
              selectedRole === 'client'
                ? 'bg-gradient-to-br from-primary-600 to-primary-900'
                : 'bg-gradient-to-br from-accent-600 to-amber-900'
            } flex items-center justify-center`}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="text-6xl mb-4">{selectedRole === 'client' ? '👤' : '🔧'}</div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          {/* Sparkle badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-primary-300 text-sm mb-6"
          >
            <Sparkles className="w-4 h-4" />
            {user?.name ? `${t('roleSelection.title')}, ${user.name.split(' ')[0]}!` : t('roleSelection.title')}
          </motion.div>

          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            {t('roleSelection.subtitle')}
          </h1>
        </motion.div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8 mb-8">
          <RoleCard
            type="client"
            isSelected={selectedRole === 'client'}
            isHovered={hoveredRole === 'client'}
            onSelect={handleSelect}
            onHover={setHoveredRole}
            t={t}
          />
          <RoleCard
            type="worker"
            isSelected={selectedRole === 'worker'}
            isHovered={hoveredRole === 'worker'}
            onSelect={handleSelect}
            onHover={setHoveredRole}
            t={t}
          />
        </div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-sm text-surface-400"
        >
          💡 {t('roleSelection.switchAnytime')}
        </motion.p>
      </div>
    </div>
  );
}

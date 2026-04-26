import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Users, Briefcase, Calendar, TrendingUp, DollarSign,
  CheckCircle, UserCheck, AlertTriangle, Search, Filter,
  MoreVertical, Eye, Shield, Ban, Star, ArrowUpRight
} from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { label: 'Total Users', value: '12,458', icon: Users, color: 'text-primary-500', bg: 'bg-primary-50 dark:bg-primary-900/20', change: '+12%' },
    { label: 'Active Workers', value: '3,247', icon: Briefcase, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', change: '+8%' },
    { label: 'Bookings Today', value: '156', icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20', change: '+24%' },
    { label: 'Revenue', value: '45,200 EGP', icon: DollarSign, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20', change: '+18%' },
  ];

  const recentUsers = [
    { id: 1, name: 'Ahmed Hassan', email: 'ahmed@demo.com', role: 'Client', status: 'active', joined: 'Apr 20, 2026', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed' },
    { id: 2, name: 'Sara Mohamed', email: 'sara@demo.com', role: 'Worker', status: 'active', joined: 'Apr 19, 2026', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara' },
    { id: 3, name: 'Omar Al-Rashid', email: 'omar@demo.com', role: 'Worker', status: 'pending', joined: 'Apr 18, 2026', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Omar' },
    { id: 4, name: 'Fatima Al-Zahra', email: 'fatima@demo.com', role: 'Worker', status: 'active', joined: 'Apr 17, 2026', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima' },
    { id: 5, name: 'Khalid Ben Ahmed', email: 'khalid@demo.com', role: 'Client', status: 'suspended', joined: 'Apr 16, 2026', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khalid' },
  ];

  const pendingVerifications = [
    { id: 1, name: 'Nour El-Din', trade: 'Moving Expert', docs: 3, submitted: '2 hours ago', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nour' },
    { id: 2, name: 'Hassan El-Sayed', trade: 'Master Carpenter', docs: 5, submitted: '5 hours ago', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hassan' },
  ];

  const statusBadge = (status) => {
    const map = {
      active: 'badge-success',
      pending: 'badge-warning',
      suspended: 'badge-danger',
    };
    return map[status] || 'badge-primary';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'workers', label: 'Workers', icon: Briefcase },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-white">
            Admin Dashboard ⚙️
          </h1>
          <p className="text-surface-500 mt-1">Manage your platform and monitor performance</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 rounded-xl bg-surface-100 dark:bg-surface-800 w-fit">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-surface-700 shadow-sm text-surface-900 dark:text-white'
                  : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial="hidden" animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {stats.map((stat, i) => (
            <motion.div key={i} variants={fadeUp} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className="flex items-center gap-1 text-xs font-semibold text-green-500">
                  <ArrowUpRight className="w-3 h-3" />
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-surface-500 mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Users Table */}
          <div className="lg:col-span-2">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card overflow-hidden">
              <div className="p-5 border-b border-surface-100 dark:border-surface-700/50 flex items-center justify-between">
                <h2 className="font-semibold text-surface-900 dark:text-white">Recent Users</h2>
                <div className="relative">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                  <input type="text" placeholder="Search users..." className="input-field ps-9 py-2 text-xs w-48" />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-surface-100 dark:border-surface-700/50">
                      <th className="text-start text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3">User</th>
                      <th className="text-start text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3">Role</th>
                      <th className="text-start text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3">Status</th>
                      <th className="text-start text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3">Joined</th>
                      <th className="text-end text-xs font-semibold text-surface-500 uppercase tracking-wider px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((user, i) => (
                      <tr key={user.id} className="border-b border-surface-50 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors last:border-0">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-lg bg-surface-200" />
                            <div>
                              <p className="text-sm font-medium text-surface-900 dark:text-white">{user.name}</p>
                              <p className="text-xs text-surface-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className="badge-primary text-[10px]">{user.role}</span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`badge text-[10px] ${statusBadge(user.status)}`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-surface-500">{user.joined}</td>
                        <td className="px-5 py-3 text-end">
                          <div className="flex items-center justify-end gap-1">
                            <button className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-primary-500 transition-colors" title="View">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-red-500 transition-colors" title="Ban">
                              <Ban className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pending Verifications */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-500" />
                  Pending Verifications
                </h3>
                <span className="badge-warning text-[10px]">{pendingVerifications.length} pending</span>
              </div>
              <div className="space-y-3">
                {pendingVerifications.map(v => (
                  <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                    <img src={v.avatar} alt={v.name} className="w-10 h-10 rounded-xl bg-surface-200" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{v.name}</p>
                      <p className="text-xs text-surface-500">{v.trade} · {v.docs} docs</p>
                    </div>
                    <div className="flex gap-1">
                      <button className="p-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-white" title="Approve">
                        <CheckCircle className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded-lg bg-surface-200 dark:bg-surface-700 hover:bg-red-100 dark:hover:bg-red-900/20 text-surface-500 hover:text-red-500" title="Reject">
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="card p-5">
              <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Platform Health</h3>
              <div className="space-y-3">
                {[
                  { label: 'Uptime', value: '99.9%', color: 'bg-green-500' },
                  { label: 'Avg Response', value: '120ms', color: 'bg-blue-500' },
                  { label: 'Satisfaction', value: '94%', color: 'bg-amber-500' },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-surface-500">{item.label}</span>
                      <span className="font-semibold text-surface-700 dark:text-surface-200">{item.value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-200 dark:bg-surface-700 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: item.value }}
                        transition={{ duration: 1, delay: i * 0.2 }}
                        className={`h-full rounded-full ${item.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

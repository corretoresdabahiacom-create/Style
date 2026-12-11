import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, getDocs, deleteDoc, doc, query, orderBy, updateDoc, addDoc } from 'firebase/firestore';
import { Users, Plus, Trash2, Edit2, Search, Filter, Mail, Phone, MapPin, Calendar, CreditCard, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { AdBanner } from '../../components/AdBanner';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

interface UserData {
  id: string;
  displayName: string;
  email: string;
  subscriptionDate: string;
  address: string;
  plan: 'free' | 'pro' | 'business';
  paymentMethod: string;
  expiryDate: string;
  contact: string;
  photoURL?: string;
  status: 'active' | 'inactive' | 'pending';
  credits?: number;
  streak?: number;
}

export const AdminUsers = () => {
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<string>('all');

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'users'), orderBy('displayName', 'asc')));
      const usersData = snap.docs.map(d => {
        const data = d.data();
        let subDateStr = '';
        if (data.subscriptionDate) {
          if (typeof data.subscriptionDate.toDate === 'function') {
            subDateStr = data.subscriptionDate.toDate().toISOString().split('T')[0];
          } else if (data.subscriptionDate.seconds) {
            subDateStr = new Date(data.subscriptionDate.seconds * 1000).toISOString().split('T')[0];
          } else {
            subDateStr = String(data.subscriptionDate).split('T')[0];
          }
        }
        let expDateStr = '';
        if (data.expiryDate) {
          if (typeof data.expiryDate.toDate === 'function') {
            expDateStr = data.expiryDate.toDate().toISOString().split('T')[0];
          } else if (data.expiryDate.seconds) {
            expDateStr = new Date(data.expiryDate.seconds * 1000).toISOString().split('T')[0];
          } else {
            expDateStr = String(data.expiryDate).split('T')[0];
          }
        }
        return {
          id: d.id,
          ...data,
          subscriptionDate: subDateStr,
          expiryDate: expDateStr
        } as UserData;
      });
      setUsers(usersData);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', id));
      fetchUsers();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'users');
    }
  };

  const handleEdit = (user: UserData) => {
    setEditingUser(user);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const { id, ...data } = editingUser;
      await updateDoc(doc(db, 'users', id), data);
      setIsEditing(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = (u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPlan = filterPlan === 'all' || u.plan === filterPlan;
    return matchesSearch && matchesPlan;
  });

  const planStats = [
    { name: t('pricing.starter.title'), value: users.filter(u => u.plan === 'free' || !u.plan).length, color: '#94a3b8' },
    { name: t('pricing.pro.title'), value: users.filter(u => u.plan === 'pro').length, color: '#3b82f6' },
    { name: t('pricing.business.title'), value: users.filter(u => u.plan === 'business').length, color: '#10b981' },
  ];

  const statusStats = [
    { name: t('admin.users.status.active'), value: users.filter(u => u.status === 'active').length },
    { name: t('admin.users.status.inactive'), value: users.filter(u => u.status === 'inactive').length },
    { name: t('admin.users.status.pending'), value: users.filter(u => u.status === 'pending').length },
  ];

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">{t('nav.admin.users')}</h1>
          <p className="text-zinc-500 font-medium">{t('admin.users.subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder={t('admin.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-zinc-900 outline-none transition-all w-64"
            />
          </div>
          <select 
            value={filterPlan}
            onChange={(e) => setFilterPlan(e.target.value)}
            className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-bold hover:bg-zinc-50 transition-all outline-none"
          >
            <option value="all">{t('admin.filter')}</option>
            <option value="free">{t('pricing.starter.title')}</option>
            <option value="pro">{t('pricing.pro.title')}</option>
            <option value="business">{t('pricing.business.title')}</option>
          </select>
        </div>
      </div>

      <AdBanner placement="admin_users" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-zinc-900">{t('admin.users.stats.plans')}</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {planStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-zinc-900">{t('admin.users.stats.status')}</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-zinc-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.name')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.subscriptionDate')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.plan')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.address')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.contact')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.paymentMethod')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.expiry')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest text-right">{t('admin.finance.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-50/50 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-200 overflow-hidden border border-zinc-200">
                        {user.photoURL ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" /> : <Users className="w-full h-full p-2 text-zinc-400" />}
                      </div>
                      <div>
                        <p className="text-sm font-black text-zinc-900">{user.displayName || t('admin.noName')}</p>
                        <p className="text-xs text-zinc-500 font-medium">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6 text-sm font-bold text-zinc-500">{user.subscriptionDate || '-'}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                      user.plan === 'business' ? 'bg-emerald-100 text-emerald-700' : 
                      user.plan === 'pro' ? 'bg-blue-100 text-blue-700' : 
                      'bg-zinc-100 text-zinc-600'
                    }`}>
                      {user.plan ? t(`pricing.${user.plan}.title`) : t('pricing.starter.title')}
                    </span>
                  </td>
                  <td className="p-6 text-sm font-bold text-zinc-500 truncate max-w-[150px]">{user.address || '-'}</td>
                  <td className="p-6 text-sm font-bold text-zinc-500">{user.contact || '-'}</td>
                  <td className="p-6 text-sm font-bold text-zinc-500">{user.paymentMethod || '-'}</td>
                  <td className="p-6 text-sm font-bold text-zinc-500">{user.expiryDate || '-'}</td>
                  <td className="p-6 text-right space-x-2">
                    <button 
                      onClick={() => handleEdit(user)}
                      className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(user.id)}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isEditing && editingUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50">
                <h2 className="text-2xl font-black text-zinc-900">{t('admin.users.editTitle')}</h2>
                <button onClick={() => setIsEditing(false)} className="text-zinc-400 hover:text-zinc-900 transition-colors">
                  <Plus className="rotate-45" size={24} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.name')}</label>
                    <input 
                      type="text" 
                      value={editingUser.displayName}
                      onChange={(e) => setEditingUser({ ...editingUser, displayName: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.contact')}</label>
                    <input 
                      type="text" 
                      value={editingUser.contact}
                      onChange={(e) => setEditingUser({ ...editingUser, contact: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.address')}</label>
                    <input 
                      type="text" 
                      value={editingUser.address}
                      onChange={(e) => setEditingUser({ ...editingUser, address: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.plan')}</label>
                    <select 
                      value={editingUser.plan}
                      onChange={(e) => setEditingUser({ ...editingUser, plan: e.target.value as any })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    >
                      <option value="free">{t('pricing.starter.title')}</option>
                      <option value="pro">{t('pricing.pro.title')}</option>
                      <option value="business">{t('pricing.business.title')}</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.subscriptionDate')}</label>
                    <input 
                      type="date" 
                      value={editingUser.subscriptionDate}
                      onChange={(e) => setEditingUser({ ...editingUser, subscriptionDate: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.expiry')}</label>
                    <input 
                      type="date" 
                      value={editingUser.expiryDate}
                      onChange={(e) => setEditingUser({ ...editingUser, expiryDate: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.paymentMethod')}</label>
                    <select 
                      value={editingUser.paymentMethod}
                      onChange={(e) => setEditingUser({ ...editingUser, paymentMethod: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    >
                      <option value="Credit Card">{t('admin.users.payment.card')}</option>
                      <option value="PIX">{t('admin.users.payment.pix')}</option>
                      <option value="Boleto">{t('admin.users.payment.boleto')}</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.users.field.status')}</label>
                    <select 
                      value={editingUser.status}
                      onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as any })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    >
                      <option value="active">{t('admin.users.status.active')}</option>
                      <option value="inactive">{t('admin.users.status.inactive')}</option>
                      <option value="pending">{t('admin.users.status.pending')}</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Credits</label>
                    <input 
                      type="number" 
                      value={editingUser.credits || 0}
                      onChange={(e) => setEditingUser({ ...editingUser, credits: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Streak</label>
                    <input 
                      type="number" 
                      value={editingUser.streak || 0}
                      onChange={(e) => setEditingUser({ ...editingUser, streak: Number(e.target.value) })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-6 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 bg-zinc-100 text-zinc-600 rounded-xl font-bold hover:bg-zinc-200 transition-all"
                  >
                    {t('admin.settings.reset')}
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-200"
                  >
                    {t('admin.settings.save')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, updateDoc, Timestamp, serverTimestamp } from 'firebase/firestore';
import { CircleDollarSign, Plus, Trash2, ArrowUpRight, ArrowDownRight, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { AdBanner } from '../../components/AdBanner';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface Transaction {
  id: string;
  type: 'entry' | 'exit';
  amount: number;
  description: string;
  date: any;
}

export const AdminFinance = () => {
  const { t } = useLanguage();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    type: 'entry' as 'entry' | 'exit',
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const fetchTransactions = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'finance'), orderBy('date', 'desc')));
      const txs = snap.docs.map(d => {
        const data = d.data();
        let formattedDate = '';
        if (data.date) {
          if (typeof data.date.toDate === 'function') {
            formattedDate = data.date.toDate().toISOString().split('T')[0];
          } else if (data.date instanceof Date) {
            formattedDate = data.date.toISOString().split('T')[0];
          } else if (data.date && typeof data.date === 'object' && (data.date as any).seconds) {
            formattedDate = new Date((data.date as any).seconds * 1000).toISOString().split('T')[0];
          } else if (typeof data.date === 'string') {
            formattedDate = data.date.split('T')[0];
          }
        }
        return {
          id: d.id,
          ...data,
          date: formattedDate
        } as Transaction;
      });
      setTransactions(txs);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'finance');
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        date: Timestamp.fromDate(new Date(formData.date)),
        createdAt: editingId ? undefined : serverTimestamp()
      };
      
      if (editingId) {
        const { createdAt, ...updatePayload } = payload;
        await updateDoc(doc(db, 'finance', editingId), updatePayload);
      } else {
        await addDoc(collection(db, 'finance'), payload);
      }
      setIsAdding(false);
      setEditingId(null);
      setFormData({ type: 'entry', amount: 0, description: '', date: new Date().toISOString().split('T')[0] });
      fetchTransactions();
    } catch (err) {
      handleFirestoreError(err, editingId ? OperationType.UPDATE : OperationType.CREATE, 'finance');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'finance', id));
      fetchTransactions();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'finance');
    }
  };

  const handleEdit = (tx: Transaction) => {
    setFormData({
      type: tx.type,
      amount: tx.amount,
      description: tx.description,
      date: tx.date
    });
    setEditingId(tx.id);
    setIsAdding(true);
  };

  const totalEntry = transactions.filter(t => t.type === 'entry').reduce((acc, t) => acc + t.amount, 0);
  const totalExit = transactions.filter(t => t.type === 'exit').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalEntry - totalExit;

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight">{t('admin.finance.title')}</h1>
          <p className="text-zinc-500 font-medium">{t('admin.finance.subtitle')}</p>
        </div>
        <button
          onClick={() => {
            setIsAdding(true);
            setEditingId(null);
            setFormData({ type: 'entry', amount: 0, description: '', date: new Date().toISOString().split('T')[0] });
          }}
          className="px-6 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all flex items-center gap-2 shadow-lg shadow-zinc-200"
        >
          <Plus size={20} /> {t('admin.finance.add')}
        </button>
      </div>

      <AdBanner placement="admin_finance" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
              <ArrowUpRight className="text-white w-6 h-6" />
            </div>
          </div>
          <p className="text-sm text-zinc-500 font-bold uppercase tracking-wider">{t('admin.finance.entry')}</p>
          <p className="text-3xl font-black text-emerald-600 mt-1">{t('admin.stats.revenueFormat', { value: totalEntry.toFixed(2) })}</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg">
              <ArrowDownRight className="text-white w-6 h-6" />
            </div>
          </div>
          <p className="text-sm text-zinc-500 font-bold uppercase tracking-wider">{t('admin.finance.exit')}</p>
          <p className="text-3xl font-black text-red-600 mt-1">{t('admin.stats.revenueFormat', { value: totalExit.toFixed(2) })}</p>
        </div>
        <div className="bg-zinc-900 p-8 rounded-[2rem] border border-zinc-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <CircleDollarSign className="text-white w-6 h-6" />
            </div>
          </div>
          <p className="text-sm text-zinc-400 font-bold uppercase tracking-wider">{t('admin.finance.balance')}</p>
          <p className="text-3xl font-black text-white mt-1">{t('admin.stats.revenueFormat', { value: balance.toFixed(2) })}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-sm space-y-6">
        <h2 className="text-xl font-black text-zinc-900">{t('admin.finance.cashFlow')}</h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={transactions.slice().reverse().map(t => ({ name: t.date, amount: t.type === 'entry' ? t.amount : -t.amount }))}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600}} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-[2.5rem] border border-zinc-200 shadow-xl"
          >
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.finance.type')}</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                >
                  <option value="entry">{t('admin.finance.entry')}</option>
                  <option value="exit">{t('admin.finance.exit')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.finance.amount')}</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.finance.description')}</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-black text-zinc-900 uppercase tracking-wider">{t('admin.finance.date')}</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
                />
              </div>
              <div className="lg:col-span-4 flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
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
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[2.5rem] border border-zinc-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.finance.date')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.finance.description')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.finance.type')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">{t('admin.finance.amount')}</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest text-right">{t('admin.finance.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-50/50 transition-colors">
                  <td className="p-6 text-sm font-bold text-zinc-500">{tx.date}</td>
                  <td className="p-6 text-sm font-black text-zinc-900">{tx.description}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                      tx.type === 'entry' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {tx.type === 'entry' ? t('admin.finance.entry') : t('admin.finance.exit')}
                    </span>
                  </td>
                  <td className={`p-6 text-sm font-black ${tx.type === 'entry' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {tx.type === 'entry' ? '+' : '-'} {t('admin.stats.revenueFormat', { value: tx.amount.toFixed(2) })}
                  </td>
                  <td className="p-6 text-right space-x-2">
                    <button 
                      onClick={() => handleEdit(tx)}
                      className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(tx.id)}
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
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { collection, getDocs, updateDoc, doc, query, orderBy, deleteDoc, Timestamp } from 'firebase/firestore';
import { Users, Search, Filter, MoreVertical, Shield, ShieldAlert, ShieldOff, Trash2, Edit2, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import { AdBanner } from '../../components/AdBanner';

interface Subscription {
  id: string;
  userId: string;
  userEmail: string;
  planId: 'monthly' | 'annual';
  amount: number;
  currency: 'BRL' | 'USD';
  status: 'active' | 'suspended' | 'cancelled' | 'paid_off';
  startDate: any;
  endDate?: any;
  createdAt: any;
}

export const AdminSubscriptions = () => {
  const { t } = useLanguage();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchSubscriptions = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'subscriptions'), orderBy('createdAt', 'desc')));
      setSubscriptions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Subscription)));
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: Subscription['status']) => {
    try {
      await updateDoc(doc(db, 'subscriptions', id), { status: newStatus });
      fetchSubscriptions();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'subscriptions');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este registro de pagamento?')) return;
    try {
      await deleteDoc(doc(db, 'subscriptions', id));
      fetchSubscriptions();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'subscriptions');
    }
  };

  const filtered = subscriptions.filter(sub => {
    const matchesSearch = sub.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         sub.userId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || sub.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700';
      case 'suspended': return 'bg-amber-100 text-amber-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'paid_off': return 'bg-blue-100 text-blue-700';
      default: return 'bg-zinc-100 text-zinc-700';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-black text-zinc-900 tracking-tight">Gestão de Pagamentos</h1>
        <p className="text-zinc-500 font-medium">Administre as assinaturas e status financeiro dos usuários.</p>
      </div>

      <AdBanner placement="admin_subscriptions" />

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por email ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none font-medium"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 bg-white border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none font-bold"
        >
          <option value="all">Todos os Status</option>
          <option value="active">Ativos</option>
          <option value="suspended">Suspensos</option>
          <option value="cancelled">Cancelados</option>
          <option value="paid_off">Baixados</option>
        </select>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-zinc-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Usuário</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Plano</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Valor</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Status</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest">Data</th>
                <th className="p-6 text-xs font-black text-zinc-400 uppercase tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-zinc-400 font-medium">Carregando assinaturas...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-zinc-400 font-medium">Nenhuma assinatura encontrada.</td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-zinc-900">{sub.userEmail}</span>
                        <span className="text-[10px] text-zinc-400 font-mono">{sub.userId}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="text-sm font-bold text-zinc-600 capitalize">{sub.planId}</span>
                    </td>
                    <td className="p-6">
                      <span className="text-sm font-black text-zinc-900">
                        {sub.currency === 'BRL' ? 'R$' : '$'} {sub.amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${getStatusColor(sub.status)}`}>
                        {sub.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className="text-sm text-zinc-500 font-medium">
                        {sub.startDate?.toDate?.() ? sub.startDate.toDate().toLocaleDateString() : 'N/A'}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex justify-end gap-2">
                        {sub.status !== 'active' && (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'active')}
                            className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Ativar"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        {sub.status !== 'suspended' && (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'suspended')}
                            className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Suspender"
                          >
                            <ShieldAlert size={18} />
                          </button>
                        )}
                        {sub.status !== 'paid_off' && (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'paid_off')}
                            className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Dar Baixa"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        {sub.status !== 'cancelled' && (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'cancelled')}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancelar"
                          >
                            <XCircle size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(sub.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, orderBy, writeBatch } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Sparkles, 
  Trash2, 
  Scissors, 
  Shirt, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Plus, 
  Phone, 
  MapPin, 
  Info,
  CalendarCheck
} from 'lucide-react';

interface Booking {
  id: string;
  userId: string;
  userName: string;
  service: string;
  bookingDate: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: any;
}

export const BookingPage = () => {
  const [user] = useAuthState(auth);
  const { language, t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]); // To find conflicting slots
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [selectedService, setSelectedService] = useState('Corte de Cabelo Premium');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [notes, setNotes] = useState('');

  const services = language === 'pt' ? [
    { name: 'Corte de Cabelo Premium', duration: '40 min', icon: Scissors, desc: 'Corte clássico, moderno ou degradê perfeito, finalizado com pomada premium.' },
    { name: 'Barboterapia & Design', duration: '30 min', icon: Scissors, desc: 'Alinhamento de barba com navalha, toalha quente e óleos hidrantes.' },
    { name: 'Combo Style AI (Cabelo + Barba)', duration: '70 min', icon: Sparkles, desc: 'O cuidado completo premium recomendado pelos estilistas artificiais.' },
    { name: 'Consultoria de Visagismo AI', duration: '60 min', icon: Shirt, desc: 'Análise visagista completa combinada com simulações e diretrizes de corte.' },
  ] : [
    { name: 'Premium Haircut', duration: '40 min', icon: Scissors, desc: 'Classic, modern, or perfect fade styling, finished with professional pomade.' },
    { name: 'Beard Trimming & Shave', duration: '30 min', icon: Scissors, desc: 'Beard grooming with razor profiling, hot towel, and hydrating beard oils.' },
    { name: 'Style AI Combo (Hair + Beard)', duration: '70 min', icon: Sparkles, desc: 'Our complete double signature session recommended by top stylists.' },
    { name: 'AI Visagism Consultation', duration: '60 min', icon: Shirt, desc: 'Visagism analysis paired with real simulation and style guidelines.' },
  ];

  // Time Slots
  const timeSlots = [
    '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  // Pre-fill date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  // Fetch bookings in real-time
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    // User-specific query
    const userQuery = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid),
      orderBy('bookingDate', 'asc')
    );

    const unsubscribeUser = onSnapshot(userQuery, (snapshot) => {
      const items: Booking[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Booking);
      });
      setBookings(items);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching user bookings:", err);
      // Fallback if index is building or database is blank
      setLoading(false);
    });

    // All bookings query to calculate available slots
    const allQuery = query(
      collection(db, 'public_bookings'),
      where('status', '!=', 'cancelled')
    );

    const unsubscribeAll = onSnapshot(allQuery, (snapshot) => {
      const items: Booking[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Booking);
      });
      setAllBookings(items);
    }, (err) => {
      console.error("Error fetching all bookings:", err);
    });

    return () => {
      unsubscribeUser();
      unsubscribeAll();
    };
  }, [user]);

  // Available slots check
  const isTimeSlotBooked = (date: string, slot: string) => {
    return allBookings.some(b => b.bookingDate === date && b.timeSlot === slot);
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError(language === 'pt' ? 'Você precisa estar logado para agendar.' : 'You must be logged in to book.');
      return;
    }

    if (!selectedDate || !selectedTimeSlot || !selectedService) {
      setError(language === 'pt' ? 'Por favor, preencha todos os campos obrigatórios.' : 'Please fill all required fields.');
      return;
    }

    // Double check conflict
    if (isTimeSlotBooked(selectedDate, selectedTimeSlot)) {
      setError(language === 'pt' ? 'Este horário já foi preenchido. Por favor selecione outro.' : 'This timeslot is already booked. Please choose another.');
      return;
    }

    try {
      setError(null);
      setSuccessMsg(null);

      const batch = writeBatch(db);
      const bRef = doc(collection(db, 'bookings'));
      const pbRef = doc(db, 'public_bookings', `${selectedDate}_${selectedTimeSlot}`);

      batch.set(bRef, {
        userId: user.uid,
        userName: user.displayName || user.email || 'Client',
        service: selectedService,
        bookingDate: selectedDate,
        timeSlot: selectedTimeSlot,
        status: 'pending',
        notes: notes.trim(),
        createdAt: new Date()
      });

      batch.set(pbRef, {
        userId: user.uid,
        bookingDate: selectedDate,
        timeSlot: selectedTimeSlot,
        status: 'pending',
        createdAt: new Date()
      });

      await batch.commit();

      setSuccessMsg(language === 'pt' ? 'Horário agendado com sucesso! Aguarde confirmação.' : 'Appointment requested successfully! Awaiting confirmation.');
      setSelectedTimeSlot('');
      setNotes('');
      
      // Auto clear positive feedback
      setTimeout(() => setSuccessMsg(null), 6000);
    } catch (err: any) {
      console.error("Booking failed:", err);
      setError(language === 'pt' ? 'Erro ao enviar agendamento: ' + err.message : 'Error submitting booking: ' + err.message);
    }
  };

  const handleDelete = async (bookingId: string) => {
    if (!confirm(language === 'pt' ? 'Tem certeza que deseja cancelar este agendamento?' : 'Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      const bToCancel = bookings.find(b => b.id === bookingId);

      const batch = writeBatch(db);
      batch.delete(doc(db, 'bookings', bookingId));
      if (bToCancel) {
        batch.delete(doc(db, 'public_bookings', `${bToCancel.bookingDate}_${bToCancel.timeSlot}`));
      }
      await batch.commit();

      setSuccessMsg(language === 'pt' ? 'Agendamento cancelado com sucesso.' : 'Booking cancelled successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      console.error("Cancellation failed:", err);
      setError(language === 'pt' ? 'Não foi possível cancelar o agendamento' : 'Could not cancel booking');
    }
  };

  // Next 14 days generator
  const getNextDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      const weekday = d.toLocaleDateString(language === 'pt' ? 'pt-BR' : 'en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      days.push({ dateStr, weekday, dayNum });
    }
    return days;
  };

  const statusBadges = {
    pending: {
      bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-800/50',
      label: language === 'pt' ? 'Pendente' : 'Pending',
      dot: 'bg-amber-400'
    },
    confirmed: {
      bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50',
      label: language === 'pt' ? 'Confirmado' : 'Confirmed',
      dot: 'bg-emerald-500'
    },
    cancelled: {
      bg: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-800/50',
      label: language === 'pt' ? 'Cancelado' : 'Cancelled',
      dot: 'bg-red-500'
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 pb-20 pt-6 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-12 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-black rounded-full mb-4">
            <Sparkles size={14} className="animate-pulse text-amber-400" />
            {language === 'pt' ? 'ATENDIMENTO EXCLUSIVO' : 'EXCLUSIVE SERVICE'}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {language === 'pt' ? 'Agendamento de Horário' : 'Salon Appointments'}
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400 max-w-xl text-sm sm:text-base">
            {language === 'pt' 
              ? 'Reserve seu visual perfeito de maneira automatizada e prática em nosso salão parceiro.' 
              : 'Book your signature haircut or grooming session instantly with our real-time calendar.'}
          </p>
        </div>

        {/* Global Notifications */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-2xl flex items-center gap-3 text-red-700 dark:text-red-400 text-sm"
            >
              <XCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-start">
          
          {/* Booking Config Form */}
          <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 p-6 sm:p-8 transition-all shadow-sm">
            <h2 className="text-lg font-black text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
              <CalendarIcon className="text-zinc-500" size={20} />
              {language === 'pt' ? 'Escolha o Serviço e Data' : 'Configure Appointment'}
            </h2>

            <form onSubmit={handleBook} className="space-y-6">
              
              {/* Service Cards Select */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  {language === 'pt' ? '1. Selecione o Serviço' : '1. Select Service'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {services.map((srv) => {
                    const isSelected = selectedService === srv.name;
                    return (
                      <button
                        key={srv.name}
                        type="button"
                        onClick={() => setSelectedService(srv.name)}
                        className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between h-auto min-h-[140px] focus:outline-none ${
                          isSelected 
                            ? 'border-zinc-900 dark:border-white bg-zinc-900/5 dark:bg-white/5 ring-1 ring-zinc-900 dark:ring-white' 
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-start justify-between w-full">
                          <div className="p-2 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-zinc-100 dark:border-zinc-700">
                            <srv.icon size={18} className="text-zinc-900 dark:text-white" />
                          </div>
                        </div>
                        <div className="mt-4">
                          <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight">{srv.name}</h3>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{srv.desc}</p>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono mt-2 block">{srv.duration}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date selection shortcuts (next 14 days) */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  {language === 'pt' ? '2. Escolha o Dia' : '2. Choose Date'}
                </label>

                {/* Calendar Ribbon */}
                <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none mb-3 -mx-2 px-2 mask-linear">
                  {getNextDays().map((day) => {
                    const isCurrent = selectedDate === day.dateStr;
                    return (
                      <button
                        key={day.dateStr}
                        type="button"
                        onClick={() => {
                          setSelectedDate(day.dateStr);
                          setSelectedTimeSlot('');
                        }}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border min-w-[64px] transition-all shrink-0 focus:outline-none ${
                          isCurrent 
                            ? 'border-zinc-900 dark:border-white bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                        }`}
                      >
                        <span className={`text-[10px] uppercase tracking-wider font-extrabold ${isCurrent ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-400'}`}>
                          {day.weekday}
                        </span>
                        <span className="text-lg font-black mt-1 leading-none">
                          {day.dayNum}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Manual date input fallback */}
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTimeSlot('');
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white text-sm font-semibold focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white focus:outline-none"
                  />
                  <CalendarIcon size={16} className="absolute right-4 top-3.5 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  {language === 'pt' ? '3. Horários Disponíveis' : '3. Select Timeslot'}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map((slot) => {
                    const isBooked = isTimeSlotBooked(selectedDate, slot);
                    const isSelected = selectedTimeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`py-3 px-2 rounded-xl text-xs font-extrabold tracking-tight border transition-all text-center flex flex-col items-center justify-center gap-1 focus:outline-none ${
                          isBooked 
                            ? 'bg-zinc-100 dark:bg-zinc-800/50 border-transparent text-zinc-300 dark:text-zinc-700 cursor-not-allowed line-through' 
                            : isSelected 
                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white shadow-sm font-black' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900'
                        }`}
                      >
                        <Clock size={12} className={isBooked ? 'opacity-20' : 'opacity-70'} />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Booking Notes */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                  {language === 'pt' ? 'Observações / Instruções (Opcional)' : 'Special Request / Notes (Optional)'}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={language === 'pt' ? 'Ex: Prefiro degradê baixo na máquina, trazer foto de referência' : 'Ex: Low fade on side, haircut styling details'}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white text-sm focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white focus:outline-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-black rounded-2xl text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                <CalendarCheck size={18} />
                {language === 'pt' ? 'Confirmar Agendamento Premium' : 'Book Appointment Slots'}
              </button>

            </form>
          </div>

          {/* User's Bookings Tracking Grid */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 p-6 shadow-sm transition-colors">
              <h2 className="text-lg font-black text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
                <CalendarCheck className="text-zinc-500" size={20} />
                {language === 'pt' ? 'Meus Agendamentos' : 'My Appointments'}
              </h2>

              {(() => {
                const alerts: { id: string; type: 'one-day' | 'two-hours'; message: string }[] = [];
                const now = new Date();
                bookings.forEach(b => {
                  if (b.status === 'cancelled') return;
                  try {
                    const [year, month, day] = b.bookingDate.split('-').map(Number);
                    const [hour, min] = b.timeSlot.split(':').map(Number);
                    const eventTime = new Date(year, month - 1, day, hour, min);
                    const diffMs = eventTime.getTime() - now.getTime();
                    
                    if (diffMs > 0) {
                      const diffHours = diffMs / (1000 * 60 * 60);
                      if (diffHours <= 2) {
                        alerts.push({
                          id: `${b.id}-2h`,
                          type: 'two-hours',
                          message: language === 'pt' 
                            ? `🚨 Falta menos de 2 horas! Seu agendamento de "${b.service}" é hoje às ${b.timeSlot}.`
                            : `🚨 Less than 2 hours left! Your "${b.service}" appointment is today at ${b.timeSlot}.`
                        });
                      } else if (diffHours <= 24) {
                        alerts.push({
                          id: `${b.id}-1d`,
                          type: 'one-day',
                          message: language === 'pt'
                            ? `⏰ Lembrete: Seu agendamento de "${b.service}" é amanhã, às ${b.timeSlot}.`
                            : `⏰ Reminder: Your "${b.service}" appointment is tomorrow at ${b.timeSlot}.`
                        });
                      }
                    }
                  } catch (e) {
                    console.error(e);
                  }
                });

                if (alerts.length === 0) return null;

                return (
                  <div className="mb-6 space-y-2">
                    <span className="block text-xs font-black uppercase tracking-wider text-amber-500 dark:text-amber-400">
                      {language === 'pt' ? 'Alertas e Lembretes' : 'Booking Alerts'}
                    </span>
                    {alerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-3 rounded-2xl border text-xs font-bold leading-relaxed flex items-start gap-2.5 shadow-sm ${
                          alert.type === 'two-hours'
                            ? 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40 animate-pulse'
                            : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40'
                        }`}
                      >
                        <span>{alert.message}</span>
                      </motion.div>
                    ))}
                  </div>
                );
              })()}

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-500 dark:text-zinc-600 gap-2">
                  <div className="w-6 h-6 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs">{language === 'pt' ? 'Buscando horários...' : 'Syncing data...'}</p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-12 bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <CalendarIcon className="mx-auto text-zinc-300 dark:text-zinc-700 w-10 h-10 mb-3" />
                  <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{language === 'pt' ? 'Nenhum agendamento ativo' : 'No upcoming appointments'}</p>
                  <p className="text-xs text-zinc-400 mt-1 max-w-[200px] mx-auto">
                    {language === 'pt' ? 'Seus horários reservados aparecerão aqui.' : 'Book a timeslot on the left calendar to start.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => {
                    const badge = statusBadges[booking.status] || statusBadges.pending;
                    
                    // Format dates prettily
                    let prettyDate = booking.bookingDate;
                    try {
                      const [year, month, day] = booking.bookingDate.split('-');
                      const dObj = new Date(Number(year), Number(month) - 1, Number(day));
                      prettyDate = dObj.toLocaleDateString(language === 'pt' ? 'pt-BR' : 'en-US', {
                        day: 'numeric',
                        month: 'short',
                        weekday: 'short'
                      });
                    } catch (e) {}

                    return (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/40 dark:bg-zinc-900/30 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-black text-zinc-400 dark:text-zinc-500 font-mono tracking-wider block mb-1">
                              {prettyDate} @ {booking.timeSlot}
                            </span>
                            <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight">
                              {booking.service}
                            </h4>
                          </div>

                          <div className={`px-2.5 py-1 rounded-full border text-[10px] font-black flex items-center gap-1.5 ${badge.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            {badge.label}
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-3 p-2 bg-white dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-700/50 text-[11px] text-zinc-500 dark:text-zinc-400 italic">
                            {booking.notes}
                          </div>
                        )}

                        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                            ID: {booking.id.substring(0, 6)}
                          </span>
                          
                          {booking.status !== 'cancelled' && (
                            <button
                              onClick={() => handleDelete(booking.id)}
                              className="text-[11px] font-extrabold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1.5 focus:outline-none"
                            >
                              <Trash2 size={12} />
                              {language === 'pt' ? 'Cancelar' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Calendar, Clock, Scissors, Award, CheckCircle, XCircle, Star, Sparkles, 
  LogOut, User, LayoutDashboard, CalendarDays, BarChart3, Users,
  DollarSign, TrendingUp, Wallet, MapPin, Phone, Settings, CreditCard, 
  QrCode, Save, Instagram
} from 'lucide-react';
import { motion } from 'motion/react';
import { Appointment, User as UserType, Barber, Service } from '../types';
import { BARBERS } from '../data';

interface DashboardProps {
  user: UserType;
  appointments: Appointment[];
  onCancelAppointment: (id: string) => void;
  onCompleteAppointment?: (id: string) => void; // Admin action
  onLeaveReview: (barberId: string, rating: number, comment: string, appointmentId: string) => void;
  onLogout: () => void;
  shopConfig?: {
    name: string;
    address: string;
    phone: string;
    whatsapp: string;
    instagram: string;
    workingHours: string;
    slotInterval?: number;
  };
  onUpdateShopConfig?: (newConfig: {
    name: string;
    address: string;
    phone: string;
    whatsapp: string;
    instagram: string;
    workingHours: string;
    slotInterval: number;
  }) => void;
  services?: Service[];
  onUpdateService?: (updatedService: Service) => void;
}

export default function Dashboard({
  user,
  appointments,
  onCancelAppointment,
  onCompleteAppointment,
  onLeaveReview,
  onLogout,
  shopConfig,
  onUpdateShopConfig,
  services = [],
  onUpdateService
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'my_bookings' | 'loyalty' | 'admin_panel'>('my_bookings');
  const [adminSubTab, setAdminSubTab] = useState<'appointments' | 'finance' | 'settings'>('appointments');
  const [reviewingAppointmentId, setReviewingAppointmentId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Fields for settings form state
  const [shopName, setShopName] = useState(shopConfig?.name || 'BARBEARIA CRISTIANO');
  const [shopAddress, setShopAddress] = useState(shopConfig?.address || 'Av. Paulista, 1000 • Cerqueira César • São Paulo - SP');
  const [shopPhone, setShopPhone] = useState(shopConfig?.phone || '(11) 99999-8888');
  const [shopWhatsapp, setShopWhatsapp] = useState(shopConfig?.whatsapp || '(11) 99999-8888');
  const [shopInstagram, setShopInstagram] = useState(shopConfig?.instagram || '@barbeariacristiano');
  const [shopHours, setShopHours] = useState(shopConfig?.workingHours || 'Terça a Sábado: 09h às 20h');
  const [slotInterval, setSlotInterval] = useState(shopConfig?.slotInterval || 40);

  // Keep form synced with shopConfig updates
  React.useEffect(() => {
    if (shopConfig) {
      setShopName(shopConfig.name);
      setShopAddress(shopConfig.address);
      setShopPhone(shopConfig.phone);
      setShopWhatsapp(shopConfig.whatsapp);
      setShopInstagram(shopConfig.instagram);
      setShopHours(shopConfig.workingHours);
      setSlotInterval(shopConfig.slotInterval || 40);
    }
  }, [shopConfig]);

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateShopConfig) {
      onUpdateShopConfig({
        name: shopName.trim(),
        address: shopAddress.trim(),
        phone: shopPhone.trim(),
        whatsapp: shopWhatsapp.trim(),
        instagram: shopInstagram.trim(),
        workingHours: shopHours.trim(),
        slotInterval: Number(slotInterval),
      });
    }
  };

  // Filter client-specific appointments
  const clientAppointments = appointments.filter((app) => app.userId === user.id);
  const upcomingAppointments = clientAppointments.filter((app) => app.status === 'confirmed' || app.status === 'pending_payment');
  const pastAppointments = clientAppointments.filter((app) => app.status === 'completed' || app.status === 'cancelled');

  const isAdmin = user.role === 'admin';

  // Stats calculation for Admin panel
  const totalRevenue = appointments
    .filter((app) => app.status === 'completed')
    .reduce((sum, app) => sum + app.servicePrice, 0);

  // Financial statistics by payment method
  const revenuePix = appointments
    .filter((app) => app.status === 'completed' && app.paymentMethod === 'pix')
    .reduce((sum, app) => sum + app.servicePrice, 0);

  const revenueCard = appointments
    .filter((app) => app.status === 'completed' && app.paymentMethod === 'card')
    .reduce((sum, app) => sum + app.servicePrice, 0);

  const revenueLocal = appointments
    .filter((app) => app.status === 'completed' && app.paymentMethod === 'local')
    .reduce((sum, app) => sum + app.servicePrice, 0);

  const completedCount = appointments.filter((app) => app.status === 'completed').length;
  const pendingCount = appointments.filter((app) => app.status === 'pending_payment' || app.status === 'confirmed').length;

  const handleReviewSubmit = (e: React.FormEvent, app: Appointment) => {
    e.preventDefault();
    if (!rating || !comment.trim()) return;
    
    onLeaveReview(app.barberId, rating, comment, app.id);
    setReviewingAppointmentId(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Profile & Navigation Header */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col md:flex-row justify-between items-center gap-4 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl -z-10" />

        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-black text-2xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-white tracking-wide">{user.name}</h3>
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                isAdmin ? 'bg-red-500/10 text-red-400 border border-red-900/45' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
              }`}>
                {isAdmin ? 'Administrador' : 'Cliente VIP'}
              </span>
            </div>
            <p className="text-xs text-neutral-400">{user.email} • {user.phone}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2 justify-center md:justify-end w-full md:w-auto">
          <button
            onClick={() => setActiveTab('my_bookings')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'my_bookings'
                ? 'bg-amber-500 text-neutral-950'
                : 'bg-neutral-950 border border-neutral-850 text-neutral-400 hover:text-white'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Meus Agendamentos</span>
          </button>

          {!isAdmin && (
            <button
              onClick={() => setActiveTab('loyalty')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'loyalty'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'bg-neutral-950 border border-neutral-850 text-neutral-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Cartão Fidelidade</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin_panel')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'admin_panel'
                  ? 'bg-amber-500 text-neutral-950 shadow-sm shadow-amber-500/10'
                  : 'bg-neutral-950 border border-neutral-850 text-neutral-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Painel Admin ({appointments.length})</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="p-2 bg-neutral-950 hover:bg-red-950/20 border border-neutral-850 hover:border-red-900/30 text-neutral-400 hover:text-red-400 rounded-lg transition"
            title="Sair da Conta"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB CONTENT: CLIENT BOOKINGS */}
      {activeTab === 'my_bookings' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Upcoming Section */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-md font-bold text-white tracking-wide">Próximos Agendamentos</h4>
              <span className="text-xs text-neutral-500">{upcomingAppointments.length} agendados</span>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-neutral-800 rounded-xl text-neutral-500">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                <p className="text-sm font-semibold">Nenhum agendamento futuro</p>
                <p className="text-xs mt-1">Escolha um serviço e garanta seu horário na agenda acima!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((app) => (
                  <div key={app.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition hover:border-neutral-750">
                    <div className="flex gap-3.5">
                      <div className="p-2.5 bg-neutral-950 border border-neutral-850 rounded-lg text-amber-500 self-start">
                        <Scissors className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-bold text-white text-sm">{app.serviceName}</h5>
                        <p className="text-xs text-neutral-400 mt-0.5">Barbeiro: {app.barberName}</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-neutral-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                            {app.date.split('-').reverse().join('/')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-neutral-500" />
                            {app.time}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto shrink-0 gap-2 border-t sm:border-t-0 border-neutral-800/80 pt-3 sm:pt-0">
                      <div className="text-right">
                        <p className="text-xs font-semibold text-neutral-400">Valor</p>
                        <p className="text-sm font-extrabold text-white">R$ {app.servicePrice.toFixed(2).replace('.', ',')}</p>
                      </div>

                      <div className="flex gap-2 items-center">
                        <span className={`text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-full ${
                          app.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-950' : 'bg-amber-500/10 text-amber-500 border border-amber-950'
                        }`}>
                          {app.paymentStatus === 'paid' ? 'Pago' : 'Pagar no Local'}
                        </span>
                        
                        <button
                          onClick={() => onCancelAppointment(app.id)}
                          className="px-2 py-1 text-[10px] font-bold text-neutral-400 hover:text-red-400 border border-neutral-850 hover:border-red-950/40 hover:bg-red-950/10 rounded-sm transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past History / Review section */}
          <div className="space-y-4">
            <h4 className="text-md font-bold text-white tracking-wide">Histórico & Avaliações</h4>
            {pastAppointments.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-neutral-800 rounded-xl text-neutral-600 text-xs">
                Nenhum histórico disponível ainda.
              </div>
            ) : (
              <div className="space-y-3">
                {pastAppointments.map((app) => {
                  const hasReview = false; // Mock tracking of reviews inside memory
                  return (
                    <div key={app.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-xs space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-white truncate max-w-[140px]">{app.serviceName}</p>
                          <p className="text-neutral-500 mt-0.5">Barbeiro: {app.barberName.split(' ')[0]}</p>
                        </div>
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase ${
                          app.status === 'completed'
                            ? 'bg-emerald-950/50 text-emerald-400'
                            : 'bg-neutral-950/60 text-neutral-500'
                        }`}>
                          {app.status === 'completed' ? 'Concluído' : 'Cancelado'}
                        </span>
                      </div>

                      <div className="flex justify-between text-neutral-500 border-t border-neutral-850 pt-2">
                        <span>{app.date.split('-').reverse().slice(0, 2).join('/')} às {app.time}</span>
                        <span className="font-bold text-neutral-400">R$ {app.servicePrice.toFixed(2).replace('.', ',')}</span>
                      </div>

                      {/* LEAVE REVIEW ACCORDION */}
                      {app.status === 'completed' && (
                        <div className="pt-1.5">
                          {reviewingAppointmentId === app.id ? (
                            <form onSubmit={(e) => handleReviewSubmit(e, app)} className="space-y-2 bg-neutral-950 p-2.5 rounded-lg border border-neutral-850">
                              <p className="font-bold text-neutral-300 text-[10px] uppercase">Como foi sua experiência?</p>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="p-0.5"
                                  >
                                    <Star className={`w-4 h-4 ${rating >= star ? 'text-amber-500 fill-amber-500' : 'text-neutral-700'}`} />
                                  </button>
                                ))}
                              </div>
                              <input
                                type="text"
                                required
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Deixe um elogio ou comentário..."
                                className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-2 py-1 text-xs text-white focus:outline-hidden focus:border-amber-500"
                              />
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setReviewingAppointmentId(null)}
                                  className="px-2 py-0.5 text-[9px] text-neutral-400"
                                >
                                  Cancelar
                                </button>
                                <button
                                  type="submit"
                                  className="px-2.5 py-1 bg-amber-500 text-neutral-950 font-bold text-[9px] rounded-sm hover:bg-amber-600 transition"
                                >
                                  Enviar
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              onClick={() => setReviewingAppointmentId(app.id)}
                              className="w-full py-1.5 bg-neutral-950 border border-neutral-850 hover:bg-neutral-850 text-amber-500 hover:text-amber-400 rounded-md font-bold text-center transition flex items-center justify-center gap-1"
                            >
                              <Star className="w-3.5 h-3.5" />
                              <span>Avaliar Atendimento</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: LOYALTY STAMP CARD */}
      {activeTab === 'loyalty' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-center space-y-6 shadow-lg max-w-xl mx-auto relative overflow-hidden">
          {/* Background visuals */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -z-10" />

          <div className="space-y-1">
            <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 mb-2">
              <Award className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black tracking-wide text-white">Cartão Fidelidade Cristiano</h4>
            <p className="text-xs text-neutral-400">Complete 10 cortes ou barbas e ganhe o 11º inteiramente de graça!</p>
          </div>

          {/* Stamp circles grid */}
          <div className="grid grid-cols-5 gap-3 max-w-sm mx-auto p-4 bg-neutral-950 border border-neutral-850 rounded-xl">
            {Array.from({ length: 10 }).map((_, index) => {
              const stampNumber = index + 1;
              const hasStamp = user.loyaltyPoints >= stampNumber;

              return (
                <div
                  key={index}
                  className={`aspect-square rounded-full border flex flex-col items-center justify-center relative transition-all duration-300 ${
                    hasStamp
                      ? 'bg-amber-500 border-amber-500 text-neutral-950 shadow-md shadow-amber-500/10 scale-105'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-500'
                  }`}
                >
                  {hasStamp ? (
                    <Scissors className="w-5 h-5 font-black" />
                  ) : stampNumber === 10 ? (
                    <Sparkles className="w-5 h-5 text-neutral-700 animate-pulse" />
                  ) : (
                    <span className="text-xs font-bold">{stampNumber}</span>
                  )}
                  {stampNumber === 10 && (
                    <span className="absolute -top-1 -right-1 text-[7px] font-black bg-amber-500 text-neutral-950 px-1 py-0.2 rounded-full uppercase scale-90">VIP</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-1 text-xs">
            <p className="text-neutral-300 font-semibold">
              Progresso: <span className="text-amber-500 font-bold">{user.loyaltyPoints}</span> de <span className="text-white">10</span> selos acumulados
            </p>
            <p className="text-neutral-500 text-[10px]">
              Os selos são creditados automaticamente assim que o barbeiro marca o atendimento como concluído.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ADMIN PANEL */}
      {activeTab === 'admin_panel' && isAdmin && (
        <div className="space-y-6">
          {/* Admin Panel Sub-tabs Menu */}
          <div className="flex border-b border-neutral-850 gap-2 overflow-x-auto pb-px">
            <button
              onClick={() => setAdminSubTab('appointments')}
              className={`pb-3 px-4 text-xs font-bold tracking-wider uppercase transition border-b-2 whitespace-nowrap ${
                adminSubTab === 'appointments'
                  ? 'border-amber-500 text-amber-500'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              Fila de Agendamentos
            </button>
            <button
              onClick={() => setAdminSubTab('finance')}
              className={`pb-3 px-4 text-xs font-bold tracking-wider uppercase transition border-b-2 whitespace-nowrap ${
                adminSubTab === 'finance'
                  ? 'border-amber-500 text-amber-500'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              Financeiro Integrado
            </button>
            <button
              onClick={() => setAdminSubTab('settings')}
              className={`pb-3 px-4 text-xs font-bold tracking-wider uppercase transition border-b-2 whitespace-nowrap ${
                adminSubTab === 'settings'
                  ? 'border-amber-500 text-amber-500'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              Configurações Gerais
            </button>
          </div>

          {/* SUBTAB: APPOINTMENTS */}
          {adminSubTab === 'appointments' && (
            <div className="space-y-6">
              {/* Quick Metrics Dashboard Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-1 shadow-sm">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5 text-amber-500" />
                    <span>Receita Concluída</span>
                  </p>
                  <h4 className="text-xl font-black text-white">R$ {totalRevenue.toFixed(2).replace('.', ',')}</h4>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-1 shadow-sm">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Concluídos</span>
                  </p>
                  <h4 className="text-xl font-black text-white">{completedCount}</h4>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-1 shadow-sm">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Pendentes</span>
                  </p>
                  <h4 className="text-xl font-black text-white">{pendingCount}</h4>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-1 shadow-sm">
                  <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    <span>Agendamentos Totais</span>
                  </p>
                  <h4 className="text-xl font-black text-white">{appointments.length}</h4>
                </div>
              </div>

              {/* Core appointments list for admins */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
                <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-850 flex justify-between items-center">
                  <h4 className="text-sm font-bold text-white tracking-wide">Fila de Agendamentos Geral</h4>
                  <span className="text-xs bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded-md text-neutral-400">Visualização Admin</span>
                </div>

                {appointments.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500 text-xs">
                    Nenhum agendamento registrado no sistema.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-800 text-neutral-400 bg-neutral-950/20 font-semibold">
                          <th className="p-4">Cliente</th>
                          <th className="p-4">Serviço / Preço</th>
                          <th className="p-4">Barbeiro</th>
                          <th className="p-4">Data & Hora</th>
                          <th className="p-4">Pagamento</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-850 text-neutral-300">
                        {appointments.map((app) => (
                          <tr key={app.id} className="hover:bg-neutral-950/10 transition-colors">
                            <td className="p-4">
                              <p className="font-bold text-white truncate max-w-32">{app.userName}</p>
                              <p className="text-[10px] text-neutral-500">ID: {app.userId.substring(0, 8)}...</p>
                            </td>
                            <td className="p-4">
                              <p className="font-semibold text-white">{app.serviceName}</p>
                              <p className="text-[10px] text-amber-500 font-bold">R$ {app.servicePrice.toFixed(2).replace('.', ',')}</p>
                            </td>
                            <td className="p-4 font-semibold text-white">
                              {app.barberName.split(' ')[0]}
                            </td>
                            <td className="p-4">
                              <p className="font-bold text-neutral-200">{app.date.split('-').reverse().join('/')}</p>
                              <p className="text-[10px] text-neutral-500">{app.time}</p>
                            </td>
                            <td className="p-4">
                              <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm ${
                                app.paymentStatus === 'paid' ? 'bg-emerald-950/60 text-emerald-400' : 'bg-amber-950/60 text-amber-400'
                              }`}>
                                {app.paymentStatus === 'paid' ? 'Pago' : 'Local'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`text-[9px] font-bold uppercase ${
                                app.status === 'confirmed' ? 'text-emerald-400' :
                                app.status === 'pending_payment' ? 'text-amber-400' :
                                app.status === 'completed' ? 'text-blue-400' : 'text-neutral-500'
                              }`}>
                                {app.status === 'confirmed' ? 'Confirmado' :
                                 app.status === 'pending_payment' ? 'Aguard. Pgto' :
                                 app.status === 'completed' ? 'Concluído' : 'Cancelado'}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-1 whitespace-nowrap">
                              {onCompleteAppointment && (app.status === 'confirmed' || app.status === 'pending_payment') && (
                                <button
                                  onClick={() => onCompleteAppointment(app.id)}
                                  className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-sm transition"
                                  title="Marcar como Concluído"
                                >
                                  Concluir
                                </button>
                              )}
                              {(app.status === 'confirmed' || app.status === 'pending_payment') && (
                                <button
                                  onClick={() => onCancelAppointment(app.id)}
                                  className="px-2 py-1 bg-neutral-800 hover:bg-red-950/20 text-neutral-400 hover:text-red-400 hover:border-red-900 border border-neutral-850 rounded-sm transition text-[10px] font-bold"
                                  title="Cancelar agendamento"
                                >
                                  Cancelar
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUBTAB: FINANCE */}
          {adminSubTab === 'finance' && (
            <div className="space-y-6">
              {/* Financial Dashboard Summary Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Balance Summary */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between shadow-lg">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Faturamento Concluído</span>
                    </p>
                    <h3 className="text-2xl font-black text-white">R$ {totalRevenue.toFixed(2).replace('.', ',')}</h3>
                    <p className="text-[10px] text-neutral-400">Total liquidado através do sistema</p>
                  </div>
                  <div className="pt-4 border-t border-neutral-850 flex items-center justify-between text-[11px] text-neutral-400">
                    <span>Média por Atendimento:</span>
                    <span className="font-bold text-white">
                      R$ {completedCount > 0 ? (totalRevenue / completedCount).toFixed(2).replace('.', ',') : '0,00'}
                    </span>
                  </div>
                </div>

                {/* Progress Towards Goal */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between shadow-lg">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl" />
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                      <span>Meta Mensal Progressiva</span>
                    </p>
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-2xl font-black text-white">
                        {Math.min(100, Math.round((totalRevenue / 2000) * 100))}%
                      </h3>
                      <span className="text-[10px] text-neutral-400">R$ {totalRevenue.toFixed(0)} de R$ 2.000,00</span>
                    </div>
                    {/* Goal Progress Bar */}
                    <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-850/60">
                      <div 
                        className="bg-amber-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (totalRevenue / 2000) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="pt-3 text-[10px] text-neutral-400 flex items-center gap-1 leading-snug">
                    <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                    <span>Alcance 100% para bater a meta de faturamento estimada.</span>
                  </div>
                </div>

                {/* Methods Breakdown Summary */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between shadow-lg">
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                      <span>Faturamento por Forma de Pagamento</span>
                    </p>
                    <div className="space-y-2 text-xs">
                      {/* Pix bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="flex items-center gap-1 text-neutral-400">
                            <QrCode className="w-3 h-3 text-emerald-400" /> PIX
                          </span>
                          <span className="font-bold text-white">R$ {revenuePix.toFixed(2).replace('.', ',')}</span>
                        </div>
                        <div className="w-full bg-neutral-950 h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-400 h-full"
                            style={{ width: `${totalRevenue > 0 ? (revenuePix / totalRevenue) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Card bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="flex items-center gap-1 text-neutral-400">
                            <CreditCard className="w-3 h-3 text-blue-400" /> Cartão
                          </span>
                          <span className="font-bold text-white">R$ {revenueCard.toFixed(2).replace('.', ',')}</span>
                        </div>
                        <div className="w-full bg-neutral-950 h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-blue-400 h-full"
                            style={{ width: `${totalRevenue > 0 ? (revenueCard / totalRevenue) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Local payment bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="flex items-center gap-1 text-neutral-400">
                            <User className="w-3 h-3 text-amber-500" /> No Local
                          </span>
                          <span className="font-bold text-white">R$ {revenueLocal.toFixed(2).replace('.', ',')}</span>
                        </div>
                        <div className="w-full bg-neutral-950 h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full"
                            style={{ width: `${totalRevenue > 0 ? (revenueLocal / totalRevenue) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transactions Ledger */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
                <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-850 flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">Fluxo de Caixa & Transações</h4>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Histórico completo de receitas e liquidações do caixa</p>
                  </div>
                  <span className="text-xs bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded-md text-emerald-400 font-bold uppercase tracking-wider text-[10px]">Integrado</span>
                </div>

                {appointments.filter(a => a.status === 'completed').length === 0 ? (
                  <div className="p-8 text-center text-neutral-500 text-xs">
                    Nenhum atendimento liquidado no histórico financeiro ainda.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-800 text-neutral-400 bg-neutral-950/20 font-semibold">
                          <th className="p-4">Identificador</th>
                          <th className="p-4">Cliente / Origem</th>
                          <th className="p-4">Serviço Prestado</th>
                          <th className="p-4">Forma de Recebimento</th>
                          <th className="p-4">Data do Recebimento</th>
                          <th className="p-4 text-right">Valor Líquido</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-850 text-neutral-300">
                        {appointments
                          .filter(app => app.status === 'completed')
                          .map((app) => (
                            <tr key={app.id} className="hover:bg-neutral-950/10 transition-colors">
                              <td className="p-4 font-mono text-[10px] text-neutral-500">
                                TXN_{app.id.substring(4, 11).toUpperCase()}
                              </td>
                              <td className="p-4 font-semibold text-white">
                                {app.userName}
                              </td>
                              <td className="p-4 text-neutral-300">
                                {app.serviceName}
                              </td>
                              <td className="p-4">
                                <span className="inline-flex items-center gap-1.5">
                                  {app.paymentMethod === 'pix' && <><QrCode className="w-3.5 h-3.5 text-emerald-400" /> <span className="text-neutral-400">PIX QR Code</span></>}
                                  {app.paymentMethod === 'card' && <><CreditCard className="w-3.5 h-3.5 text-blue-400" /> <span className="text-neutral-400">Cartão de Crédito</span></>}
                                  {app.paymentMethod === 'local' && <><User className="w-3.5 h-3.5 text-amber-500" /> <span className="text-neutral-400">Pagar na Recepção</span></>}
                                </span>
                              </td>
                              <td className="p-4 text-neutral-400">
                                {app.date.split('-').reverse().join('/')} às {app.time}
                              </td>
                              <td className="p-4 text-right text-emerald-400 font-extrabold text-sm">
                                + R$ {app.servicePrice.toFixed(2).replace('.', ',')}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUBTAB: SETTINGS */}
          {adminSubTab === 'settings' && (
            <>
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
              <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-850 flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide">Dados Operacionais da Barbearia</h4>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Altere as informações de cabeçalho, rodapé e contatos públicos da loja</p>
                </div>
                <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
                  <Settings className="w-4 h-4" />
                </div>
              </div>

              <form onSubmit={handleSettingsSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Shop Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Nome Comercial da Barbearia
                    </label>
                    <div className="relative">
                      <Scissors className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                      <input
                        type="text"
                        required
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  {/* Hours */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Horário Geral de Funcionamento
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                      <input
                        type="text"
                        required
                        value={shopHours}
                        onChange={(e) => setShopHours(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  {/* Telephone */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Telefone Fixo / Celular de Contato
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                      <input
                        type="text"
                        required
                        value={shopPhone}
                        onChange={(e) => setShopPhone(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  {/* Whatsapp */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      WhatsApp Link / Link de agendamentos
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-emerald-500" />
                      <input
                        type="text"
                        required
                        value={shopWhatsapp}
                        onChange={(e) => setShopWhatsapp(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  {/* Instagram Username */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Nome de Usuário do Instagram
                    </label>
                    <div className="relative">
                      <Instagram className="absolute left-3 top-3 w-4 h-4 text-purple-400" />
                      <input
                        type="text"
                        required
                        value={shopInstagram}
                        onChange={(e) => setShopInstagram(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  {/* Complete Address */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Endereço Comercial Completo
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-neutral-500" />
                      <textarea
                        required
                        rows={2}
                        value={shopAddress}
                        onChange={(e) => setShopAddress(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition resize-none"
                      />
                    </div>
                  </div>

                  {/* Interval between cuts (slotInterval) */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Intervalo Geral entre Cortes (Para Novos Agendamentos)
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 w-4 h-4 text-amber-500" />
                      <select
                        value={slotInterval}
                        onChange={(e) => setSlotInterval(Number(e.target.value))}
                        className="w-full pl-9 pr-8 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white focus:outline-none focus:border-amber-500 transition appearance-none"
                      >
                        <option value={15}>15 minutos</option>
                        <option value={20}>20 minutos</option>
                        <option value={30}>30 minutos</option>
                        <option value={40}>40 minutos</option>
                        <option value={45}>45 minutos</option>
                        <option value={50}>50 minutos</option>
                        <option value={60}>60 minutos</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-850">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-black rounded-lg transition flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Dados Operacionais</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Configuração de Serviços & Duração dos Cortes */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg mt-6">
              <div className="px-5 py-4 bg-neutral-950 border-b border-neutral-850 flex justify-between items-center">
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide">Configuração de Serviços & Duração dos Cortes</h4>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Altere a duração de execução e o preço cobrado por cada corte ou serviço</p>
                </div>
                <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
                  <Scissors className="w-4 h-4" />
                </div>
              </div>

              <div className="p-6 space-y-4 divide-y divide-neutral-850">
                {services.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-4">Nenhum serviço disponível.</p>
                ) : (
                  services.map((service) => (
                    <ServiceRow 
                      key={service.id} 
                      service={service} 
                      onUpdateService={onUpdateService} 
                    />
                  ))
                )}
              </div>
            </div>
          </>
        )}
        </div>
      )}
    </div>
  );
}

function ServiceRow({ 
  service, 
  onUpdateService 
}: { 
  key?: string;
  service: Service; 
  onUpdateService?: (updatedService: Service) => void; 
}) {
  const [price, setPrice] = useState(service.price);
  const [duration, setDuration] = useState(service.duration);
  const [isSaving, setIsSaving] = useState(false);

  // Sync if service updates from parent
  React.useEffect(() => {
    setPrice(service.price);
    setDuration(service.duration);
  }, [service]);

  const handleSave = async () => {
    if (!onUpdateService) return;
    setIsSaving(true);
    try {
      onUpdateService({
        ...service,
        price: Number(price),
        duration: Number(duration)
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between py-4 first:pt-0 last:pb-0 gap-4">
      <div className="flex-1 min-w-0">
        <h5 className="text-xs font-bold text-white uppercase tracking-wider">{service.name}</h5>
        <p className="text-[10px] text-neutral-400 mt-1 line-clamp-1">{service.description}</p>
      </div>
      
      <div className="flex flex-wrap items-center gap-3">
        {/* Price Input */}
        <div className="w-24">
          <span className="block text-[9px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Preço (R$)</span>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-bold text-white focus:outline-none focus:border-amber-500 transition"
          />
        </div>

        {/* Duration Selection Dropdown */}
        <div className="w-32">
          <span className="block text-[9px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Duração</span>
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-bold text-white focus:outline-none focus:border-amber-500 transition"
          >
            <option value={15}>15 minutos</option>
            <option value={20}>20 minutos</option>
            <option value={30}>30 minutos</option>
            <option value={40}>40 minutos</option>
            <option value={45}>45 minutos</option>
            <option value={50}>50 minutos</option>
            <option value={60}>60 minutos</option>
            <option value={80}>80 minutos</option>
            <option value={90}>90 minutos</option>
            <option value={120}>120 minutos</option>
          </select>
        </div>

        <div className="pt-4 md:pt-0">
          <button
            onClick={handleSave}
            disabled={isSaving || (price === service.price && duration === service.duration)}
            className={`px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-wider rounded-lg transition-all ${
              price === service.price && duration === service.duration
                ? 'bg-neutral-950 text-neutral-600 border border-neutral-850 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-neutral-950 shadow-md shadow-amber-500/5'
            }`}
          >
            {isSaving ? 'Salvando...' : 'Atualizar'}
          </button>
        </div>
      </div>
    </div>
  );
}

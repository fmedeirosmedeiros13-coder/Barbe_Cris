import { useState, useEffect } from 'react';
import { 
  Scissors, MapPin, Phone, Clock, Star, Award, ShieldCheck, 
  Sparkles, Calendar, UserCheck, MessageSquare, Plus, ChevronRight, CheckCircle2,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  getDocs, 
  getDoc 
} from 'firebase/firestore';
import { db } from './lib/firebase';
import { BARBERS, SERVICES, INITIAL_REVIEWS } from './data';
import { User, Appointment, Review, Service, Barber } from './types';
import LoginModal from './components/LoginModal';
import BookingCalendar from './components/BookingCalendar';
import PaymentModal from './components/PaymentModal';
import Dashboard from './components/Dashboard';
import AddBarberModal from './components/AddBarberModal';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isAddBarberOpen, setIsAddBarberOpen] = useState(false);

  // Shop Settings configuration
  const [shopConfig, setShopConfig] = useState({
    name: 'BARBEARIA CRISTIANO',
    address: 'Av. Paulista, 1000 • Cerqueira César • São Paulo - SP',
    phone: '(11) 99999-8888',
    whatsapp: '(11) 99999-8888',
    instagram: '@barbeariacristiano',
    workingHours: 'Terça a Sábado: 09h às 20h',
    slotInterval: 40
  });
  
  // Navigation & Active Section Tabs
  const [activeTab, setActiveTab] = useState<'booking' | 'barbers' | 'dashboard'>('booking');

  const handleAddBarber = async (newBarber: Barber) => {
    try {
      await setDoc(doc(db, 'barbers', newBarber.id), newBarber);
      triggerToast(`Profissional ${newBarber.name} incluído com sucesso!`);
    } catch (e) {
      console.error('Error adding barber to Firestore:', e);
      triggerToast('Erro ao incluir profissional na nuvem.');
    }
  };

  const handleUpdateShopConfig = async (newConfig: typeof shopConfig) => {
    try {
      await setDoc(doc(db, 'shop_config', 'main'), newConfig);
      triggerToast('Informações da barbearia atualizadas com sucesso!');
    } catch (e) {
      console.error('Error updating shop config in Firestore:', e);
      triggerToast('Erro ao salvar as configurações.');
    }
  };

  const handleUpdateService = async (updatedService: Service) => {
    try {
      await setDoc(doc(db, 'services', updatedService.id), updatedService);
      triggerToast(`Serviço "${updatedService.name}" atualizado com sucesso!`);
    } catch (e) {
      console.error('Error updating service in Firestore:', e);
      triggerToast('Erro ao atualizar duração ou preço.');
    }
  };
  
  // Modals & Flows
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [currentBookingDraft, setCurrentBookingDraft] = useState<{
    service: Service;
    barber: Barber;
    date: string;
    time: string;
  } | null>(null);

  // Success alert states
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load state and synchronize with Firestore on mount
  useEffect(() => {
    // 1. Load logged-in User session locally
    const storedUser = localStorage.getItem('barbearia_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // 2. Sync Shop Settings from Firestore with auto-seeding
    const unsubConfig = onSnapshot(doc(db, 'shop_config', 'main'), async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setShopConfig(prev => ({
          ...prev,
          ...data
        }));
      } else {
        try {
          await setDoc(doc(db, 'shop_config', 'main'), shopConfig);
        } catch (e) {
          console.error('Error seeding shop config:', e);
        }
      }
    });

    // 3. Sync Barbers from Firestore with auto-seeding
    const unsubBarbers = onSnapshot(collection(db, 'barbers'), async (snapshot) => {
      if (!snapshot.empty) {
        const list: Barber[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as Barber);
        });
        setBarbers(list);
      } else {
        try {
          for (const b of BARBERS) {
            await setDoc(doc(db, 'barbers', b.id), b);
          }
        } catch (e) {
          console.error('Error seeding barbers:', e);
        }
      }
    });

    // 4. Sync Reviews from Firestore with auto-seeding
    const unsubReviews = onSnapshot(collection(db, 'reviews'), async (snapshot) => {
      if (!snapshot.empty) {
        const list: Review[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as Review);
        });
        setReviews(list);
      } else {
        try {
          for (const r of INITIAL_REVIEWS) {
            await setDoc(doc(db, 'reviews', r.id), r);
          }
        } catch (e) {
          console.error('Error seeding reviews:', e);
        }
      }
    });

    // 4.5. Sync Services from Firestore with auto-seeding & recovery of missing services
    const unsubServices = onSnapshot(collection(db, 'services'), async (snapshot) => {
      const list: Service[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Service);
      });

      const currentIds = new Set(list.map(s => s.id));
      const missingServices = SERVICES.filter(s => !currentIds.has(s.id));

      if (missingServices.length > 0) {
        try {
          for (const s of missingServices) {
            await setDoc(doc(db, 'services', s.id), s);
          }
        } catch (e) {
          console.error('Error seeding missing services:', e);
        }
      } else {
        list.sort((a, b) => a.id.localeCompare(b.id));
        setServices(list);
      }
    });

    // 5. Sync Appointments from Firestore with auto-seeding
    const unsubApps = onSnapshot(collection(db, 'appointments'), async (snapshot) => {
      if (!snapshot.empty) {
        const list: Appointment[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as Appointment);
        });
        // Sort newest first
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        setAppointments(list);
      } else {
        try {
          const today = new Date();
          const formatDate = (daysOffset: number) => {
            const d = new Date(today);
            d.setDate(today.getDate() + daysOffset);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
          };

          const defaultAppointments: Appointment[] = [
            {
              id: 'app_demo_1',
              userId: 'u_demo_client_1',
              userName: 'Gabriel Mendes',
              barberId: 'b1',
              barberName: 'Cristiano Silva',
              serviceId: 's1',
              serviceName: 'Cabelo',
              servicePrice: 41.00,
              date: formatDate(0),
              time: '10:20',
              status: 'confirmed',
              paymentMethod: 'local',
              paymentStatus: 'pending',
              createdAt: new Date().toISOString()
            },
            {
              id: 'app_demo_2',
              userId: 'u_demo_client_2',
              userName: 'Thiago Alcântara',
              barberId: 'b1',
              barberName: 'Cristiano Silva',
              serviceId: 's4',
              serviceName: 'Fazer a barba desenhada com vaporizador',
              servicePrice: 40.00,
              date: formatDate(-1),
              time: '14:00',
              status: 'completed',
              paymentMethod: 'pix',
              paymentStatus: 'paid',
              createdAt: new Date().toISOString()
            },
            {
              id: 'app_demo_3',
              userId: 'u_demo_client_3',
              userName: 'Bruno Henrique',
              barberId: 'b1',
              barberName: 'Cristiano Silva',
              serviceId: 's2',
              serviceName: 'Sobrancelha',
              servicePrice: 15.00,
              date: formatDate(-1),
              time: '16:00',
              status: 'completed',
              paymentMethod: 'card',
              paymentStatus: 'paid',
              createdAt: new Date().toISOString()
            },
            {
              id: 'app_demo_4',
              userId: 'u_demo_client_4',
              userName: 'Felipe Morais',
              barberId: 'b1',
              barberName: 'Cristiano Silva',
              serviceId: 's8',
              serviceName: 'Limpeza de pele',
              servicePrice: 30.00,
              date: formatDate(1),
              time: '11:00',
              status: 'confirmed',
              paymentMethod: 'pix',
              paymentStatus: 'paid',
              createdAt: new Date().toISOString()
            }
          ];

          for (const app of defaultAppointments) {
            await setDoc(doc(db, 'appointments', app.id), app);
          }
        } catch (e) {
          console.error('Error seeding appointments:', e);
        }
      }
    });

    return () => {
      unsubConfig();
      unsubBarbers();
      unsubReviews();
      unsubApps();
      unsubServices();
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Demo user switcher helpers
  const handleDemoLogin = (role: 'client' | 'admin') => {
    const demoClient: User = {
      id: 'u_demo_client_unique',
      name: 'Rodrigo Mello (Demo)',
      email: 'rodrigo@email.com',
      phone: '(11) 98888-7777',
      role: 'client',
      loyaltyPoints: 3
    };

    const demoAdmin: User = {
      id: 'admin_1',
      name: 'Cristiano Silva (Admin)',
      email: 'admin@barbearia.com',
      phone: '(11) 99999-9999',
      role: 'admin',
      loyaltyPoints: 10
    };

    const selectedDemo = role === 'admin' ? demoAdmin : demoClient;
    setUser(selectedDemo);
    localStorage.setItem('barbearia_current_user', JSON.stringify(selectedDemo));
    triggerToast(`Logado como ${selectedDemo.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('barbearia_current_user');
    setActiveTab('booking');
    triggerToast('Deslogado com sucesso.');
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('barbearia_current_user', JSON.stringify(loggedInUser));
    triggerToast(`Bem-vindo, ${loggedInUser.name.split(' ')[0]}!`);

    // If there is an active booking draft, resume payment flow
    if (currentBookingDraft) {
      setIsPaymentOpen(true);
    } else {
      setActiveTab('dashboard');
    }
  };

  // Start booking transition
  const handleBookingStart = (bookingDetails: {
    service: Service;
    barber: Barber;
    date: string;
    time: string;
  }) => {
    setCurrentBookingDraft(bookingDetails);

    if (!user) {
      // Must login/register first
      setIsLoginOpen(true);
    } else {
      // Proceed straight to payment
      setIsPaymentOpen(true);
    }
  };

  // Finalize payment simulation & persist appointment
  const handlePaymentSuccess = async (method: 'pix' | 'card' | 'local') => {
    if (!currentBookingDraft || !user) return;

    const newApp: Appointment = {
      id: 'app_' + Date.now(),
      userId: user.id,
      userName: user.name,
      barberId: currentBookingDraft.barber.id,
      barberName: currentBookingDraft.barber.name,
      serviceId: currentBookingDraft.service.id,
      serviceName: currentBookingDraft.service.name,
      servicePrice: currentBookingDraft.service.price,
      date: currentBookingDraft.date,
      time: currentBookingDraft.time,
      status: 'confirmed',
      paymentMethod: method,
      paymentStatus: method === 'local' ? 'pending' : 'paid',
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'appointments', newApp.id), newApp);
      // Clear draft and close modal
      setCurrentBookingDraft(null);
      setIsPaymentOpen(false);
      setActiveTab('dashboard');
      triggerToast('Agendamento realizado com sucesso!');
    } catch (e) {
      console.error('Error saving appointment to Firestore:', e);
      triggerToast('Erro ao agendar no banco de dados.');
    }
  };

  // Cancel Appointment Action
  const handleCancelAppointment = async (id: string) => {
    try {
      await updateDoc(doc(db, 'appointments', id), {
        status: 'cancelled'
      });
      triggerToast('Agendamento cancelado.');
    } catch (e) {
      console.error('Error canceling appointment on Firestore:', e);
      triggerToast('Erro ao cancelar agendamento.');
    }
  };

  // Admin Action: Complete Appointment
  const handleCompleteAppointment = async (id: string) => {
    const appToComplete = appointments.find(a => a.id === id);
    if (!appToComplete) return;

    try {
      await updateDoc(doc(db, 'appointments', id), {
        status: 'completed',
        paymentStatus: 'paid'
      });

      // Update user's loyalty points if it was a real client
      // Find client in localStorage to update points
      const storedUsers = localStorage.getItem('barbearia_users');
      if (storedUsers) {
        const users: User[] = JSON.parse(storedUsers);
        const updatedUsers = users.map((u) => {
          if (u.id === appToComplete.userId) {
            // Add 1 stamp, reset if it goes above 10
            const currentPoints = u.loyaltyPoints;
            const nextPoints = currentPoints >= 10 ? 1 : currentPoints + 1;
            return { ...u, loyaltyPoints: nextPoints };
          }
          return u;
        });
        localStorage.setItem('barbearia_users', JSON.stringify(updatedUsers));

        // Also update currently logged in user if they are the one being completed
        if (user && user.id === appToComplete.userId) {
          const nextPoints = user.loyaltyPoints >= 10 ? 1 : user.loyaltyPoints + 1;
          const updatedSelf = { ...user, loyaltyPoints: nextPoints };
          setUser(updatedSelf);
          localStorage.setItem('barbearia_current_user', JSON.stringify(updatedSelf));
        }
      }

      triggerToast('Atendimento concluído. Selo de fidelidade creditado!');
    } catch (e) {
      console.error('Error completing appointment on Firestore:', e);
      triggerToast('Erro ao concluir atendimento.');
    }
  };

  // Submit Feedback Review
  const handleLeaveReview = async (barberId: string, rating: number, comment: string) => {
    const newReview: Review = {
      id: 'rev_' + Date.now(),
      userId: user?.id || 'u_anonymous',
      userName: user?.name || 'Cliente Satisfeito',
      barberId,
      rating,
      comment,
      date: new Date().toLocaleDateString('pt-BR')
    };

    try {
      await setDoc(doc(db, 'reviews', newReview.id), newReview);
      triggerToast('Obrigado pela sua avaliação!');
    } catch (e) {
      console.error('Error saving review to Firestore:', e);
      triggerToast('Erro ao enviar avaliação.');
    }
  };

  // Find reviews specific to selected barber
  const getBarberReviews = (barberId: string) => {
    return reviews.filter((rev) => rev.barberId === barberId);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-neutral-950">
      
      {/* 🛠️ QUICK ACCESS DEMO BAR */}
      <div className="bg-neutral-900 border-b border-neutral-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs z-40 relative">
        <div className="flex items-center gap-1.5 text-neutral-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Modo de Demonstração Rápida:</span>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-neutral-500">Logado como:</span>
              <span className="text-amber-400 font-bold">{user.name}</span>
              <button
                onClick={handleLogout}
                className="px-2 py-1 bg-neutral-950 hover:bg-neutral-800 rounded-sm text-neutral-300 font-bold border border-neutral-800 transition"
              >
                Sair
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => handleDemoLogin('client')}
                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black rounded-sm transition"
              >
                Entrar como Cliente Demo
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-sm transition"
              >
                Entrar como Admin
              </button>
            </>
          )}
        </div>
      </div>

      {/* HEADER SECTION */}
      <header className="bg-neutral-950/80 backdrop-blur-md border-b border-neutral-900 sticky top-0 z-30 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('booking')}>
            <div className="p-2 bg-amber-500 text-neutral-950 rounded-lg">
              <Scissors className="w-5 h-5 rotate-90" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-widest text-white leading-none">{shopConfig.name}</h1>
              <p className="text-[9px] font-bold tracking-wider text-amber-500 uppercase mt-0.5">Estilo & Tradição</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-neutral-400">
            <button
              onClick={() => setActiveTab('booking')}
              className={`hover:text-white transition ${activeTab === 'booking' ? 'text-amber-500 font-bold' : ''}`}
            >
              Agendar Horário
            </button>
            <button
              onClick={() => setActiveTab('barbers')}
              className={`hover:text-white transition ${activeTab === 'barbers' ? 'text-amber-500 font-bold' : ''}`}
            >
              Nossos Barbeiros
            </button>
            {user && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`hover:text-white transition ${activeTab === 'dashboard' ? 'text-amber-500 font-bold' : ''}`}
              >
                Painel do Cliente
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-lg text-xs font-bold text-white transition"
              >
                <UserIcon className="w-3.5 h-3.5 text-amber-500" />
                <span>Minha Conta</span>
              </button>
            ) : (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-extrabold rounded-lg tracking-wide shadow-sm shadow-amber-500/10 transition"
              >
                Entrar / Cadastrar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* TOAST NOTIFICATION BANNER */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 z-50 bg-neutral-900 border border-neutral-800 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs text-white max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN BANNER / HERO AREA */}
      <section className="relative bg-neutral-950 py-16 md:py-24 px-4 overflow-hidden border-b border-neutral-900">
        <div className="absolute inset-0 bg-radial-gradient from-amber-500/5 via-transparent to-transparent opacity-70" />
        <div className="max-w-4xl mx-auto text-center space-y-5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full text-xs font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Atendimento Personalizado</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white uppercase leading-tight">
            ESTILO, PRECISÃO E <br className="hidden md:block" />
            <span className="text-amber-500">TRADIÇÃO DE VERDADE</span>
          </h2>
          
          <p className="text-neutral-400 text-xs md:text-sm max-w-xl mx-auto leading-relaxed">
            Mais que um corte de cabelo ou barba. Oferecemos uma experiência completa de cuidado masculino com profissionais renomados, toalha quente, café expresso e um ambiente feito para você relaxar.
          </p>

          <div className="flex flex-wrap gap-4 justify-center text-xs text-neutral-500 pt-2 font-medium">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-amber-500/70" /> {shopConfig.address}
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-4 h-4 text-amber-500/70" /> {shopConfig.phone}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-amber-500/70" /> {shopConfig.workingHours}
            </span>
          </div>
        </div>
      </section>

      {/* NAVIGATION TABS FOR MOBILE */}
      <div className="md:hidden flex bg-neutral-900 border-b border-neutral-850 p-1">
        <button
          onClick={() => setActiveTab('booking')}
          className={`flex-1 py-3 text-center text-xs font-bold transition-all ${
            activeTab === 'booking' ? 'text-amber-500 bg-neutral-950 rounded-md' : 'text-neutral-400'
          }`}
        >
          Agendar
        </button>
        <button
          onClick={() => setActiveTab('barbers')}
          className={`flex-1 py-3 text-center text-xs font-bold transition-all ${
            activeTab === 'barbers' ? 'text-amber-500 bg-neutral-950 rounded-md' : 'text-neutral-400'
          }`}
        >
          Barbeiros
        </button>
        {user && (
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-3 text-center text-xs font-bold transition-all ${
              activeTab === 'dashboard' ? 'text-amber-500 bg-neutral-950 rounded-md' : 'text-neutral-400'
            }`}
          >
            Minha Conta
          </button>
        )}
      </div>

      {/* CORE CONTROLLER BODY VIEW */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-8 md:py-12">
        <AnimatePresence mode="wait">
          
          {/* TAB: BOOKING WIZARD */}
          {activeTab === 'booking' && (
            <motion.div
              key="booking_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              <BookingCalendar 
                existingAppointments={appointments}
                onBookingComplete={handleBookingStart}
                barbers={barbers}
                services={services}
                slotInterval={shopConfig.slotInterval || 40}
              />

              {/* REVIEWS LIST DISPLAY SECTION */}
              <div className="pt-6 border-t border-neutral-900">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-black tracking-wide text-white uppercase">Avaliações Recentes</h3>
                    <p className="text-xs text-neutral-400">O que nossos clientes dizem sobre nós</p>
                  </div>
                  <div className="flex items-center gap-1 bg-neutral-900 px-3 py-1.5 rounded-lg border border-neutral-800">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-extrabold text-white">4.9 / 5</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {reviews.slice(0, 3).map((rev) => (
                    <div key={rev.id} className="bg-neutral-900/50 border border-neutral-850 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-white">{rev.userName}</span>
                        <span className="text-neutral-500">{rev.date}</span>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-neutral-800'}`} />
                        ))}
                      </div>
                      <p className="text-neutral-300 text-xs leading-relaxed italic">
                        "{rev.comment}"
                      </p>
                      <div className="pt-1 text-[10px] text-neutral-500 font-semibold uppercase">
                        Atendido por: {barbers.find(b => b.id === rev.barberId)?.name.split(' ')[0] || 'Cristiano'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: BARBER PROFILES */}
          {activeTab === 'barbers' && (
            <motion.div
              key="barbers_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="text-center max-w-lg mx-auto space-y-1.5 pb-4">
                <h3 className="text-xl font-black text-white uppercase tracking-wider">Profissionais Altamente Qualificados</h3>
                <p className="text-xs text-neutral-400">Escolha o barbeiro especializado na técnica que você procura</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {barbers.map((barber) => {
                  const barberReviewsList = getBarberReviews(barber.id);
                  const averageRating = barberReviewsList.length > 0 
                    ? parseFloat((barberReviewsList.reduce((acc, curr) => acc + curr.rating, 0) / barberReviewsList.length).toFixed(1))
                    : barber.rating;

                  return (
                    <div key={barber.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
                      <div className="relative">
                        <img
                          src={barber.avatar}
                          alt={barber.name}
                          className="w-full h-48 object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4">
                          <h4 className="text-md font-bold text-white">{barber.name}</h4>
                          <p className="text-xs text-amber-500 font-bold">{barber.role}</p>
                        </div>
                        <div className="absolute top-4 right-4 bg-neutral-950/80 px-2.5 py-1 rounded-md text-xs font-bold text-amber-500 flex items-center gap-1">
                          ★ {averageRating}
                        </div>
                      </div>

                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <p className="text-xs text-neutral-400 leading-relaxed italic">
                            "{barber.bio}"
                          </p>

                          <div className="space-y-1.5">
                            <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Especialidades</p>
                            <div className="flex flex-wrap gap-1.5">
                              {barber.specialties.map((spec, i) => (
                                <span key={i} className="text-[10px] bg-neutral-950 text-neutral-300 border border-neutral-850 px-2 py-0.5 rounded-sm">
                                  {spec}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-neutral-850 flex items-center justify-between">
                          <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-neutral-500" />
                            {barber.workingHours}
                          </span>
                          
                          <button
                            onClick={() => {
                              setActiveTab('booking');
                            }}
                            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-extrabold rounded-md transition"
                          >
                            Agendar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* PLACEHOLDER CARD: FUTURE PROFESSIONAL */}
                <div className="bg-neutral-900/40 border border-dashed border-neutral-800 hover:border-amber-500/30 rounded-xl overflow-hidden shadow-lg flex flex-col h-full justify-between p-6 transition-all duration-300">
                  <div className="space-y-4 text-center py-6 flex-grow flex flex-col justify-center">
                    <div className="w-16 h-16 rounded-full bg-neutral-950 border border-neutral-800 flex items-center justify-center mx-auto text-amber-500/85">
                      <Plus className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-md font-bold text-white uppercase tracking-wider">Futuro Profissional</h4>
                      <p className="text-xs text-amber-500/80 font-bold">Vaga em Aberto</p>
                    </div>
                    <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                      A Barbearia Cristiano está crescendo! Quer se juntar à nossa equipe ou sugerir um talento? Cadastre um novo profissional abaixo.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-850/60 text-center">
                    <button
                      onClick={() => setIsAddBarberOpen(true)}
                      className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-amber-500 hover:text-amber-400 text-xs font-bold rounded-lg transition"
                    >
                      Incluir Profissional do Corte
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && user && (
            <motion.div
              key="dashboard_tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
            >
              <Dashboard
                user={user}
                appointments={appointments}
                onCancelAppointment={handleCancelAppointment}
                onCompleteAppointment={handleCompleteAppointment}
                onLeaveReview={handleLeaveReview}
                onLogout={handleLogout}
                shopConfig={shopConfig}
                onUpdateShopConfig={handleUpdateShopConfig}
                services={services}
                onUpdateService={handleUpdateService}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-neutral-950 border-t border-neutral-900 py-10 px-4 md:px-8 mt-12 text-center text-xs text-neutral-500 space-y-4">
        <div className="flex justify-center items-center gap-2">
          <Scissors className="w-4 h-4 text-amber-500" />
          <span className="font-extrabold text-white tracking-widest uppercase">{shopConfig.name}</span>
        </div>
        <p className="max-w-md mx-auto leading-relaxed">
          {shopConfig.address} <br />
          Telefone para contato: {shopConfig.phone} &bull; WhatsApp: {shopConfig.whatsapp}
        </p>
         <p className="pt-2">
          &copy; 2026 {shopConfig.name}. Todos os direitos reservados. Desenvolvido com carinho.
        </p>
      </footer>

      {/* MODAL: LOGIN / SIGNUP */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* MODAL: INTEGRATED PAYMENT */}
      {currentBookingDraft && (
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => {
            setIsPaymentOpen(false);
            setCurrentBookingDraft(null);
          }}
          service={currentBookingDraft.service}
          barber={currentBookingDraft.barber}
          date={currentBookingDraft.date}
          time={currentBookingDraft.time}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* MODAL: ADD FUTURE PROFESSIONAL */}
      <AddBarberModal
        isOpen={isAddBarberOpen}
        onClose={() => setIsAddBarberOpen(false)}
        onAddBarber={handleAddBarber}
      />
    </div>
  );
}

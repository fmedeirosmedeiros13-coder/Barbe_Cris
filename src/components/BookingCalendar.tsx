import { useState } from 'react';
import { Calendar, Clock, Sparkles, Scissors, Coins, Check, ArrowRight, UserCheck } from 'lucide-react';
import { SERVICES, TIME_SLOTS } from '../data';
import { Service, Barber, Appointment } from '../types';

interface BookingCalendarProps {
  existingAppointments: Appointment[];
  onBookingComplete: (bookingDetails: {
    service: Service;
    barber: Barber;
    date: string;
    time: string;
  }) => void;
  barbers: Barber[];
}

export default function BookingCalendar({ existingAppointments, onBookingComplete, barbers }: BookingCalendarProps) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  
  // Date selection: Generate next 7 days
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const getNext7Days = () => {
    const days = [];
    const locale = 'pt-BR';
    const today = new Date();

    for (let i = 0; i < 8; i++) {
      const nextDay = new Date(today);
      nextDay.setDate(today.getDate() + i);
      
      // Barbershops usually close on Sundays, let's represent that but still allow bookings or mark Sunday as closed
      const isSunday = nextDay.getDay() === 0;

      const yyyy = nextDay.getFullYear();
      const mm = String(nextDay.getMonth() + 1).padStart(2, '0');
      const dd = String(nextDay.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;

      const weekdayShort = nextDay.toLocaleDateString(locale, { weekday: 'short' });
      const dayNum = nextDay.getDate();
      const monthShort = nextDay.toLocaleDateString(locale, { month: 'short' });

      days.push({
        dateString,
        weekdayShort: weekdayShort.replace('.', ''),
        dayNum,
        monthShort,
        isSunday,
      });
    }
    return days;
  };

  const dates = getNext7Days();

  // Set default date if empty
  if (!selectedDate && dates.length > 0) {
    // Find first non-sunday
    const firstAvailable = dates.find(d => !d.isSunday);
    if (firstAvailable) {
      setSelectedDate(firstAvailable.dateString);
    }
  }

  // Check which slots are already booked for this barber on this date
  const getBookedSlots = () => {
    if (!selectedBarber || !selectedDate) return [];
    return existingAppointments
      .filter(
        (app) =>
          app.barberId === selectedBarber.id &&
          app.date === selectedDate &&
          (app.status === 'confirmed' || app.status === 'pending_payment')
      )
      .map((app) => app.time);
  };

  const bookedSlots = getBookedSlots();

  const handleNextStep = () => {
    if (step === 1 && selectedService) {
      setStep(2);
    } else if (step === 2 && selectedBarber) {
      setStep(3);
    } else if (step === 3 && selectedDate && selectedTime) {
      onBookingComplete({
        service: selectedService!,
        barber: selectedBarber!,
        date: selectedDate,
        time: selectedTime,
      });
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const selectedDateObj = dates.find((d) => d.dateString === selectedDate);
  const isSundaySelected = selectedDateObj?.isSunday;

  return (
    <div className="w-full max-w-4xl mx-auto bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl">
      {/* Wizard Step Progress Tracker */}
      <div className="bg-neutral-950 px-6 py-4 border-b border-neutral-850 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Scissors className="w-5 h-5 text-amber-500" />
          <h3 className="text-md font-bold text-white tracking-wide">Agendar Horário</h3>
        </div>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step === s
                    ? 'bg-amber-500 text-neutral-950 shadow-sm shadow-amber-500/20'
                    : step > s
                    ? 'bg-neutral-800 text-amber-400'
                    : 'bg-neutral-950 text-neutral-600 border border-neutral-800'
                }`}
              >
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-amber-500' : 'bg-neutral-850'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* STEP 1: SERVICE SELECTION */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
              <div>
                <h4 className="text-lg font-bold text-white tracking-wide">Escolha o Serviço</h4>
                <p className="text-xs text-neutral-400">Selecione o serviço ideal para o seu visual hoje</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {SERVICES.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`flex items-start text-left p-4 rounded-lg border transition-all duration-200 ${
                    selectedService?.id === service.id
                      ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500'
                      : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'
                  }`}
                >
                  <div className="mr-3 mt-1 p-2 bg-neutral-950 border border-neutral-800 rounded-md text-amber-500">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white tracking-wide truncate">{service.name}</h5>
                      <span className="text-sm font-extrabold text-amber-500 shrink-0">
                        R$ {service.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2.5 text-[10px] font-semibold text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-500" />
                        {service.duration} min
                      </span>
                      <span className="capitalize">Categoria: {service.category === 'hair' ? 'Cabelo' : service.category === 'beard' ? 'Barba' : service.category === 'combo' ? 'Combo' : 'Outros'}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: BARBER SELECTION */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h4 className="text-lg font-bold text-white tracking-wide">Selecione o Barbeiro</h4>
              <p className="text-xs text-neutral-400">Escolha o profissional de sua preferência ou clique em qualquer um</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {barbers.map((barber) => (
                <button
                  key={barber.id}
                  onClick={() => setSelectedBarber(barber)}
                  className={`flex flex-col text-left rounded-xl border overflow-hidden transition-all duration-200 ${
                    selectedBarber?.id === barber.id
                      ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500'
                      : 'border-neutral-800 bg-neutral-900 hover:border-neutral-700'
                  }`}
                >
                  <div className="p-4 flex items-center gap-3 w-full">
                    <img
                      src={barber.avatar}
                      alt={barber.name}
                      className="w-12 h-12 rounded-full object-cover border border-neutral-800"
                    />
                    <div className="min-w-0">
                      <h5 className="text-sm font-bold text-white truncate">{barber.name}</h5>
                      <p className="text-xs text-amber-500 font-semibold truncate">{barber.role}</p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 mt-auto text-xs text-neutral-400 w-full border-t border-neutral-850 pt-3 flex justify-between items-center bg-neutral-950/40">
                    <span className="flex items-center gap-1 font-semibold text-amber-500">
                      ★ {barber.rating}
                    </span>
                    <span>{barber.workingHours.split(':')[0]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: DATE AND TIME SLOT SELECTION */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h4 className="text-lg font-bold text-white tracking-wide">Escolha a Data e Horário</h4>
              <p className="text-xs text-neutral-400">Selecione o melhor dia e horário disponível na agenda de {selectedBarber?.name}</p>
            </div>

            {/* Date Slider */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Selecione o Dia
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
                {dates.map((d) => (
                  <button
                    key={d.dateString}
                    onClick={() => {
                      if (!d.isSunday) {
                        setSelectedDate(d.dateString);
                        setSelectedTime(''); // Reset time selection when day changes
                      }
                    }}
                    className={`flex flex-col items-center justify-center min-w-16 h-20 rounded-lg border text-center transition-all snap-start ${
                      d.isSunday
                        ? 'border-neutral-900 bg-neutral-950/20 text-neutral-600 cursor-not-allowed opacity-50'
                        : selectedDate === d.dateString
                        ? 'border-amber-500 bg-amber-500/10 text-white'
                        : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700 text-neutral-300'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                      {d.weekdayShort}
                    </span>
                    <span className={`text-lg font-black my-0.5 ${selectedDate === d.dateString ? 'text-amber-500' : 'text-white'}`}>
                      {d.dayNum}
                    </span>
                    <span className="text-[10px] font-medium uppercase text-neutral-400">
                      {d.monthShort}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slot Selection */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Horários Disponíveis
              </label>

              {isSundaySelected ? (
                <div className="p-6 text-center border border-dashed border-neutral-800 rounded-lg text-neutral-500">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                  <p className="text-sm font-semibold">Fechado aos Domingos</p>
                  <p className="text-xs mt-1">Por favor, selecione outro dia da semana para agendamento.</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        disabled={isBooked}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2 px-1.5 text-xs font-bold rounded-md border text-center transition-all ${
                          isBooked
                            ? 'bg-neutral-950/40 border-neutral-900 text-neutral-600 cursor-not-allowed line-through'
                            : selectedTime === slot
                            ? 'bg-amber-500 border-amber-500 text-neutral-950 shadow-sm shadow-amber-500/20'
                            : 'bg-neutral-950 border-neutral-850 hover:border-neutral-700 text-neutral-300'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Booking Summary at Bottom */}
        <div className="mt-8 pt-5 border-t border-neutral-850 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-neutral-950/20 p-4 rounded-lg">
          <div className="flex flex-wrap gap-4 text-xs text-neutral-400">
            {selectedService && (
              <div className="flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-amber-500/80" />
                <div>
                  <p className="text-[10px] text-neutral-500 font-bold uppercase">Serviço</p>
                  <p className="font-semibold text-white truncate max-w-40">{selectedService.name}</p>
                </div>
              </div>
            )}
            {selectedBarber && (
              <div className="flex items-center gap-1.5 border-l border-neutral-800 pl-4">
                <UserCheck className="w-4 h-4 text-amber-500/80" />
                <div>
                  <p className="text-[10px] text-neutral-500 font-bold uppercase">Barbeiro</p>
                  <p className="font-semibold text-white">{selectedBarber.name.split(' ')[0]}</p>
                </div>
              </div>
            )}
            {selectedDate && selectedTime && (
              <div className="flex items-center gap-1.5 border-l border-neutral-800 pl-4">
                <Calendar className="w-4 h-4 text-amber-500/80" />
                <div>
                  <p className="text-[10px] text-neutral-500 font-bold uppercase">Horário</p>
                  <p className="font-semibold text-white">
                    {selectedDate.split('-').reverse().slice(0, 2).join('/')} às {selectedTime}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            {step > 1 && (
              <button
                onClick={handlePrevStep}
                className="px-4 py-2 bg-neutral-950 border border-neutral-800 hover:bg-neutral-850 text-white rounded-lg text-sm font-bold transition"
              >
                Voltar
              </button>
            )}
            
            <button
              onClick={handleNextStep}
              disabled={
                (step === 1 && !selectedService) ||
                (step === 2 && !selectedBarber) ||
                (step === 3 && (!selectedDate || !selectedTime))
              }
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 ${
                ((step === 1 && selectedService) ||
                (step === 2 && selectedBarber) ||
                (step === 3 && selectedDate && selectedTime))
                  ? 'bg-amber-500 hover:bg-amber-600 text-neutral-950 shadow-sm shadow-amber-500/15'
                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              }`}
            >
              <span>{step === 3 ? 'Confirmar & Ir para Pagamento' : 'Avançar'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

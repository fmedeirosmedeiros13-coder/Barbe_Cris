import { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  Scissors, 
  Check, 
  ArrowRight, 
  UserCheck, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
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
  services?: Service[];
  slotInterval?: number;
}

export default function BookingCalendar({ 
  existingAppointments, 
  onBookingComplete, 
  barbers,
  services = [],
  slotInterval = 40
}: BookingCalendarProps) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  
  // Date selection states
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const generateTimeSlots = (interval: number) => {
    const slots: string[] = [];
    let currentMinutes = 9 * 60; // 09:00
    const endMinutes = 20 * 60; // 20:00
    
    // Safety check to prevent infinite loops if interval is 0 or negative
    const stepInterval = interval > 0 ? interval : 40;

    while (currentMinutes + stepInterval <= endMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const mins = currentMinutes % 60;
      slots.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
      currentMinutes += stepInterval;
    }
    return slots;
  };

  const dynamicTimeSlots = generateTimeSlots(slotInterval);
  
  // Active calendar navigation date
  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  // Date math helper for pt-BR headers
  const monthName = viewDate.toLocaleDateString('pt-BR', { month: 'long' });
  const yearName = viewDate.getFullYear();
  const formattedMonthHeader = `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${yearName}`;

  const handlePrevMonth = () => {
    setViewDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setViewDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  // Generate complete grid of days including empty padding offsets
  const getDaysInMonthGrid = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    
    // First day index (0 = Sunday, 1 = Monday, etc.)
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Total days in active month
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const grid = [];

    // Empty cells padding before the 1st
    for (let i = 0; i < firstDayIndex; i++) {
      grid.push({
        dayNum: 0,
        dateString: '',
        isDisabled: true,
        isSunday: false,
        status: 'none' as const
      });
    }

    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
      const thisDate = new Date(year, month, day);
      thisDate.setHours(0, 0, 0, 0);

      const yyyy = thisDate.getFullYear();
      const mm = String(thisDate.getMonth() + 1).padStart(2, '0');
      const dd = String(thisDate.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;

      const isSunday = thisDate.getDay() === 0;
      const isPast = thisDate < today;
      const isDisabled = isPast || isSunday;

      // Availability indicator color (green = high, yellow = limited)
      const status = isDisabled 
        ? 'none' 
        : (day % 3 === 0 ? 'yellow' : 'green');

      grid.push({
        dayNum: day,
        dateString,
        isDisabled,
        isSunday,
        status
      });
    }

    return grid;
  };

  const monthGrid = getDaysInMonthGrid();

  // Helper to compute time intervals
  const getEndTime = (startTime: string, durationMinutes: number) => {
    if (!startTime) return '';
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  };

  // Check booked slots from active appointments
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

  const daysOfWeek = ['Dom.', 'Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.'];

  return (
    <div className="w-full max-w-xl mx-auto bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
      
      {/* HEADER: Selecione Data e Hora */}
      <div className="bg-neutral-950 px-6 py-4 border-b border-neutral-850 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {step > 1 ? (
            <button 
              onClick={handlePrevStep}
              className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
              <Scissors className="w-4 h-4 rotate-90" />
            </div>
          )}
          <div>
            <h3 className="text-sm font-black tracking-wide text-white uppercase">
              {step === 1 ? 'Selecione o Serviço' : step === 2 ? 'Escolha o Barbeiro' : 'Selecione Data e Hora'}
            </h3>
            <p className="text-[10px] text-neutral-400">Passo {step} de 3</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                step === s
                  ? 'bg-amber-500 w-6'
                  : step > s
                  ? 'bg-amber-500/60'
                  : 'bg-neutral-800'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-5 flex-grow">
        
        {/* STEP 1: SERVICE SELECTION */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`flex items-start text-left p-3.5 rounded-xl border transition-all duration-200 ${
                    selectedService?.id === service.id
                      ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500'
                      : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                  }`}
                >
                  <div className="mr-3 mt-0.5 p-2 bg-neutral-950 border border-neutral-800 rounded-lg text-amber-500">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white tracking-wide truncate">{service.name}</h5>
                      <span className="text-sm font-black text-amber-500 shrink-0 ml-2">
                        R$ {service.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] font-bold text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-neutral-500" />
                        {service.duration} min
                      </span>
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
            <div className="grid grid-cols-1 gap-3">
              {barbers.map((barber) => (
                <button
                  key={barber.id}
                  onClick={() => setSelectedBarber(barber)}
                  className={`flex items-center text-left p-4 rounded-xl border transition-all duration-200 ${
                    selectedBarber?.id === barber.id
                      ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500'
                      : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                  }`}
                >
                  <img
                    src={barber.avatar}
                    alt={barber.name}
                    className="w-12 h-12 rounded-full object-cover border border-neutral-800 mr-4 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-sm font-bold text-white truncate">{barber.name}</h5>
                    <p className="text-xs text-amber-500 font-semibold truncate mt-0.5">{barber.role}</p>
                    <p className="text-[10px] text-neutral-500 mt-1 font-medium">{barber.workingHours}</p>
                  </div>
                  <div className="text-right ml-2 shrink-0">
                    <span className="text-xs font-black text-amber-500 bg-amber-500/10 px-2 py-1 rounded-md">
                      ★ {barber.rating}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: DATE AND TIME SLOT SELECTION (Calendar Grid Like Image) */}
        {step === 3 && (
          <div className="space-y-6">
            
            {/* MONTH SELECTOR HEADER */}
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-extrabold text-white tracking-wide">
                {formattedMonthHeader}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 bg-neutral-950 border border-neutral-800 hover:bg-neutral-800 rounded-lg transition text-neutral-400 hover:text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1.5 bg-neutral-950 border border-neutral-800 hover:bg-neutral-800 rounded-lg transition text-neutral-400 hover:text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* DAY OF WEEK LABELS */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-neutral-500">
              {daysOfWeek.map(day => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* CALENDAR MONTH GRID */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {monthGrid.map((cell, idx) => {
                const isSelected = selectedDate === cell.dateString;
                
                if (cell.dayNum === 0) {
                  return <div key={`empty-${idx}`} />;
                }

                return (
                  <button
                    key={`day-${cell.dateString}-${idx}`}
                    disabled={cell.isDisabled}
                    onClick={() => {
                      setSelectedDate(cell.dateString);
                      setSelectedTime(''); // Reset time on day change
                    }}
                    className="flex flex-col items-center justify-center relative py-2.5 focus:outline-none"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all relative ${
                        cell.isDisabled
                          ? 'text-neutral-600 line-through opacity-40 cursor-not-allowed'
                          : isSelected
                          ? 'bg-transparent border-2 border-amber-500 text-amber-500 font-extrabold'
                          : 'text-white hover:bg-neutral-800'
                      }`}
                    >
                      {cell.dayNum}
                    </div>

                    {/* Green/Yellow status availability line beneath cell */}
                    {cell.status !== 'none' && !isSelected && (
                      <div 
                        className={`w-4 h-0.5 mt-1 rounded-full ${
                          cell.status === 'green' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`} 
                      />
                    )}
                    {isSelected && (
                      <div className="w-4 h-0.5 mt-1 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* TIME SELECTION TITLE & LIST */}
            <div className="space-y-2.5 pt-2">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider px-1">
                Horários Disponíveis
              </label>

              {/* Horizontal Scroll Time List like the design */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
                {dynamicTimeSlots.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  const isTimeSelected = selectedTime === slot;

                  return (
                    <button
                      key={slot}
                      disabled={isBooked}
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2 px-4 text-xs font-black rounded-full border transition-all snap-start shrink-0 ${
                        isBooked
                          ? 'bg-neutral-950/20 border-neutral-900 text-neutral-600 cursor-not-allowed line-through'
                          : isTimeSelected
                          ? 'bg-transparent border-2 border-amber-500 text-amber-500'
                          : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-200'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DETAILED APPOINTMENT SUMMARY CARD */}
            {selectedService && selectedBarber && (
              <div className="bg-neutral-950/60 border border-neutral-850 p-4 rounded-xl space-y-3 mt-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-sm font-black text-white">{selectedService.name}</h5>
                    <p className="text-[10px] text-neutral-400 font-bold mt-1 uppercase tracking-wide">
                      {selectedTime ? `${selectedTime} - ${getEndTime(selectedTime, selectedService.duration)}` : 'Selecione um horário'}
                    </p>
                  </div>
                  <span className="text-sm font-black text-white">
                    R$ {selectedService.price.toFixed(2).replace('.', ',')}
                  </span>
                </div>
                
                <div className="flex justify-between items-center border-t border-neutral-900 pt-3 text-xs">
                  <div className="flex items-center gap-1.5 text-neutral-300">
                    <UserCheck className="w-3.5 h-3.5 text-amber-500" />
                    <span>Equipe: <strong className="text-white">{selectedBarber.name}</strong></span>
                  </div>
                  <button 
                    onClick={() => setStep(2)}
                    className="text-[10px] font-extrabold text-amber-500 hover:text-amber-400 uppercase tracking-wider"
                  >
                    Alterar
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* FOOTER: Price summary and dynamic button */}
      <div className="bg-neutral-950 px-6 py-5 border-t border-neutral-850 space-y-4">
        {selectedService && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                1 serviço • {selectedService.duration} min
              </p>
              <h4 className="text-lg font-black text-white mt-0.5">
                R$ {selectedService.price.toFixed(2).replace('.', ',')}
              </h4>
            </div>
            
            <button
              onClick={handleNextStep}
              disabled={
                (step === 1 && !selectedService) ||
                (step === 2 && !selectedBarber) ||
                (step === 3 && (!selectedDate || !selectedTime))
              }
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                ((step === 1 && selectedService) ||
                (step === 2 && selectedBarber) ||
                (step === 3 && selectedDate && selectedTime))
                  ? 'bg-amber-500 hover:bg-amber-600 text-neutral-950 shadow-lg shadow-amber-500/10'
                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              }`}
            >
              <span>{step === 3 ? 'Confirmar Reserva' : 'Continuar'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <p className="text-[9px] text-neutral-500 leading-relaxed text-center font-medium">
          Seus dados pessoais serão processados pelo parceiro com o qual você está realizando o agendamento. Você pode encontrar mais informações <span className="underline cursor-pointer text-neutral-400">aqui</span>.
        </p>
      </div>

    </div>
  );
}

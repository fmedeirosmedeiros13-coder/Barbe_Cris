import { useState } from 'react';
import { Star, Clock, Award, ChevronRight, Sparkles, Quote } from 'lucide-react';
import { motion } from 'motion/react';
import { Barber } from '../types';

interface BarberCardProps {
  barber: Barber;
  onSelect: (barberId: string) => void;
  isSelected?: boolean;
}

export default function BarberCard({ barber, onSelect, isSelected = false }: BarberCardProps) {
  const [showBio, setShowBio] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`relative flex flex-col h-full bg-neutral-900 border ${
        isSelected ? 'border-amber-500 ring-1 ring-amber-500' : 'border-neutral-800'
      } rounded-xl overflow-hidden transition-all duration-300 shadow-lg`}
    >
      {/* Accent strip */}
      <div className={`h-1 w-full ${isSelected ? 'bg-amber-500' : 'bg-transparent'}`} />

      {/* Barber Core Info */}
      <div className="p-5 flex flex-col md:flex-row gap-4 items-center md:items-start text-center md:text-left">
        {/* Avatar */}
        <div className="relative">
          <img
            src={barber.avatar}
            alt={barber.name}
            className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-neutral-800"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-1 -right-1 bg-amber-500 text-neutral-950 px-1.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-0.5 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-neutral-950" />
            <span>{barber.rating}</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 space-y-1.5">
          <div>
            <h4 className="text-lg font-bold text-white tracking-wide">{barber.name}</h4>
            <p className="text-xs text-amber-500 font-semibold">{barber.role}</p>
          </div>

          <p className="text-xs text-neutral-400 flex items-center justify-center md:justify-start gap-1">
            <Clock className="w-3.5 h-3.5 text-neutral-500" />
            <span>{barber.workingHours}</span>
          </p>

          <p className="text-xs text-neutral-500">
            {barber.reviewsCount} avaliações de clientes satisfeitos
          </p>
        </div>
      </div>

      {/* Specialties */}
      <div className="px-5 pb-3">
        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
          <Award className="w-3.5 h-3.5 text-amber-500" />
          <span>Especialidades</span>
        </p>
        <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
          {barber.specialties.slice(0, 3).map((spec, i) => (
            <span
              key={i}
              className="text-[10px] font-medium bg-neutral-950 text-neutral-300 px-2 py-1 rounded-sm border border-neutral-850"
            >
              {spec}
            </span>
          ))}
          {barber.specialties.length > 3 && (
            <span className="text-[10px] text-neutral-500 self-center font-medium pl-1">
              +{barber.specialties.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Toggle Bio Accordion */}
      <div className="px-5 pb-4 mt-auto">
        <button
          onClick={() => setShowBio(!showBio)}
          className="text-xs text-neutral-400 hover:text-amber-500 transition-colors flex items-center gap-1 py-1"
        >
          <span>{showBio ? 'Ocultar biografia' : 'Ler mais sobre ele'}</span>
          <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${showBio ? 'rotate-90' : ''}`} />
        </button>

        {showBio && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="pt-2 text-xs text-neutral-400 border-t border-neutral-800/60 mt-1 space-y-1.5"
          >
            <p className="leading-relaxed italic text-neutral-300">
              <Quote className="w-3 h-3 text-amber-500/50 inline-block mr-1 -mt-1" />
              {barber.bio}
            </p>
          </motion.div>
        )}
      </div>

      {/* Action Button */}
      <div className="p-4 bg-neutral-950 border-t border-neutral-850 flex items-center justify-between">
        <span className="text-xs text-neutral-400">Próxima vaga hoje</span>
        <button
          onClick={() => onSelect(barber.id)}
          className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
            isSelected
              ? 'bg-amber-500 text-neutral-950'
              : 'bg-neutral-800 hover:bg-neutral-700 text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isSelected ? 'Selecionado' : 'Agendar'}</span>
        </button>
      </div>
    </motion.div>
  );
}

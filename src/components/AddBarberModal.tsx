import React, { useState } from 'react';
import { X, User, Briefcase, Award, Clock, FileText, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Barber } from '../types';

interface AddBarberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBarber: (newBarber: Barber) => void;
}

const AVATAR_TEMPLATES = [
  { url: 'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?auto=format&fit=crop&q=80&w=150&h=150', label: 'Estilo 1' },
  { url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150&h=150', label: 'Estilo 2' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150', label: 'Estilo 3' },
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150', label: 'Estilo 4' },
];

export default function AddBarberModal({ isOpen, onClose, onAddBarber }: AddBarberModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Barbeiro Especialista');
  const [bio, setBio] = useState('');
  const [specialtiesInput, setSpecialtiesInput] = useState('');
  const [workingHours, setWorkingHours] = useState('Terça a Sábado: 09h às 20h');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_TEMPLATES[0].url);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('O nome do profissional é obrigatório.');
      return;
    }

    if (!bio.trim()) {
      setError('Por favor, escreva uma breve biografia para o profissional.');
      return;
    }

    // Process specialties from comma-separated string
    const specialties = specialtiesInput
      ? specialtiesInput.split(',').map(s => s.trim()).filter(Boolean)
      : ['Cortes Modernos', 'Fade Perfeito', 'Design de Barba'];

    const newBarber: Barber = {
      id: 'b_' + Date.now(),
      name: name.trim(),
      role: role.trim() || 'Barbeiro Especialista',
      rating: 5.0, // starts with clean 5.0 rating
      reviewsCount: 0, // 0 initial reviews
      avatar: selectedAvatar,
      specialties,
      bio: bio.trim(),
      workingHours: workingHours.trim() || 'Terça a Sábado: 09h às 20h',
    };

    onAddBarber(newBarber);
    
    // Reset form states
    setName('');
    setRole('Barbeiro Especialista');
    setBio('');
    setSpecialtiesInput('');
    setWorkingHours('Terça a Sábado: 09h às 20h');
    setSelectedAvatar(AVATAR_TEMPLATES[0].url);
    
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative z-10"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-neutral-850 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-md font-black text-white uppercase tracking-wider">Incluir Novo Profissional</h3>
                  <p className="text-[10px] text-neutral-400">Adicione um novo talento à equipe de corte</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-neutral-500 hover:text-white transition rounded-lg hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto scrollbar-thin">
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold rounded-lg">
                  {error}
                </div>
              )}

              {/* Avatar Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Foto de Perfil (Modelo)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={selectedAvatar}
                    alt="Preview"
                    className="w-14 h-14 rounded-full object-cover border-2 border-amber-500"
                  />
                  <div className="grid grid-cols-4 gap-2 flex-grow">
                    {AVATAR_TEMPLATES.map((avatar) => (
                      <button
                        type="button"
                        key={avatar.url}
                        onClick={() => setSelectedAvatar(avatar.url)}
                        className={`relative rounded-lg overflow-hidden h-10 border transition ${
                          selectedAvatar === avatar.url ? 'border-amber-500' : 'border-neutral-800'
                        }`}
                      >
                        <img src={avatar.url} alt={avatar.label} className="w-full h-full object-cover" />
                        {selectedAvatar === avatar.url && (
                          <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-amber-500 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Nome do Profissional *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Lucas Nogueira"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Role */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Especialidade / Cargo
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Ex: Especialista em Degradê & Visagismo"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Specialties */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Tags de Especialidades (separadas por vírgula)
                </label>
                <div className="relative">
                  <Award className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Ex: Degradê, Riscos, Nevou, Barboterapia"
                    value={specialtiesInput}
                    onChange={(e) => setSpecialtiesInput(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Working Hours */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Horário de Trabalho
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Ex: Terça a Sábado: 09h às 20h"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">
                  Biografia / Apresentação *
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3.5 w-4 h-4 text-neutral-500" />
                  <textarea
                    required
                    rows={3}
                    placeholder="Escreva sobre a experiência, estilo ou diferenciais desse barbeiro..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs font-semibold text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 transition resize-none"
                  />
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-neutral-950 border border-neutral-800 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-lg text-xs font-bold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-black rounded-lg transition"
                >
                  Cadastrar Profissional
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

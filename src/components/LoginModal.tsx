import React, { useState } from 'react';
import { Mail, Lock, Phone, User as UserIcon, X, CalendarCheck2 } from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Fetch existing users from localStorage
    const storedUsers = localStorage.getItem('barbearia_users');
    const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

    // Ensure we have a default admin user and default client for testing
    const defaultAdmin: User = {
      id: 'admin_1',
      name: 'Cristiano Silva (Admin)',
      email: 'admin@barbearia.com',
      phone: '(11) 99999-9999',
      role: 'admin',
      loyaltyPoints: 10
    };

    const allUsers = [...users];
    if (!allUsers.some(u => u.email === defaultAdmin.email)) {
      allUsers.push(defaultAdmin);
    }

    if (isRegistering) {
      // Registration Logic
      if (!name || !email || !phone || !password) {
        setError('Por favor, preencha todos os campos.');
        return;
      }

      if (allUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError('Este e-mail já está cadastrado.');
        return;
      }

      const newUser: User = {
        id: 'u_' + Date.now(),
        name,
        email: email.toLowerCase(),
        phone,
        role: 'client',
        loyaltyPoints: 0
      };

      // In a real database we would store passwords securely. Here we store user profile metadata.
      // We will also save password mapping or simple simulation
      localStorage.setItem('barbearia_users', JSON.stringify([...users, newUser]));
      
      // Save credentials map for simulated authentication
      const creds = JSON.parse(localStorage.getItem('barbearia_credentials') || '{}');
      creds[email.toLowerCase()] = password;
      localStorage.setItem('barbearia_credentials', JSON.stringify(creds));

      onLoginSuccess(newUser);
      onClose();
    } else {
      // Login Logic
      if (!email || !password) {
        setError('Preencha o e-mail e a senha.');
        return;
      }

      // Special case: Default Admin
      if (email.toLowerCase() === 'admin@barbearia.com' && password === 'admin') {
        onLoginSuccess(defaultAdmin);
        onClose();
        return;
      }

      // Check registered users
      const foundUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      const creds = JSON.parse(localStorage.getItem('barbearia_credentials') || '{}');
      const correctPassword = creds[email.toLowerCase()];

      if (foundUser && correctPassword === password) {
        onLoginSuccess(foundUser);
        onClose();
      } else if (foundUser && email.toLowerCase() === 'cliente@barbearia.com' && password === '123456') {
        // Fallback or demo client account
        onLoginSuccess(foundUser);
        onClose();
      } else {
        setError('E-mail ou senha incorretos.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md overflow-hidden bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl"
      >
        {/* Decorative Background Accents */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-600/5 rounded-full blur-3xl -z-10" />

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-6 h-6 text-amber-500" />
            <h3 className="text-xl font-bold text-white tracking-wide">
              {isRegistering ? 'Criar Conta' : 'Acessar Conta'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-white rounded-full hover:bg-neutral-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body & Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg">
              {error}
            </div>
          )}

          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Nome Completo
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Cristiano Ronaldo"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder:text-neutral-600 focus:outline-hidden focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                  Telefone Celular
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex: (11) 99999-9999"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder:text-neutral-600 focus:outline-hidden focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: cristiano@email.com"
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder:text-neutral-600 focus:outline-hidden focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-white placeholder:text-neutral-600 focus:outline-hidden focus:border-amber-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold tracking-wide rounded-lg hover:shadow-lg hover:shadow-amber-500/10 transition duration-200"
          >
            {isRegistering ? 'Cadastrar e Entrar' : 'Entrar na Conta'}
          </button>

          <div className="pt-4 text-center border-t border-neutral-800/80">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              className="text-sm text-neutral-400 hover:text-amber-400 transition"
            >
              {isRegistering
                ? 'Já tem uma conta? Faça Login'
                : 'Novo por aqui? Crie uma conta grátis'}
            </button>
          </div>

          {/* Tips for Sandbox Testing */}
          <div className="p-3 bg-neutral-950 border border-neutral-800/60 rounded-lg text-xs text-neutral-500 text-center">
            <p className="font-semibold text-amber-500/80 mb-1">Dica de Teste:</p>
            <p>Admin: <span className="text-white font-mono">admin@barbearia.com</span> / Senha: <span className="text-white font-mono">admin</span></p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { X, CreditCard, QrCode, ShieldCheck, CheckCircle, Copy, AlertTriangle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { Service, Barber } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service;
  barber: Barber;
  date: string;
  time: string;
  onPaymentSuccess: (paymentMethod: 'pix' | 'card' | 'local') => void;
}

export default function PaymentModal({
  isOpen,
  onClose,
  service,
  barber,
  date,
  time,
  onPaymentSuccess
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Card Inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Pix state
  const [copiedPix, setCopiedPix] = useState(false);
  const [pixTimeLeft, setPixTimeLeft] = useState(180); // 3 minutes

  useEffect(() => {
    if (!isOpen) return;
    setSuccess(false);
    setProcessing(false);
    setPixTimeLeft(180);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || paymentMethod !== 'pix' || success) return;
    const interval = setInterval(() => {
      setPixTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, paymentMethod, success]);

  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyPix = () => {
    const randomPixKey = `00020101021226830014br.gov.bcb.pix2561api.pix.barbeariacristiano.com.br/v2/cob/9c${Math.random().toString(16).substr(2, 8)}5204000053039865405${service.price.toFixed(2)}5802BR5919Barbearia Cristiano6009Sao Paulo62070503***6304FC28`;
    navigator.clipboard.writeText(randomPixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  };

  const handleSubmitCard = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        onPaymentSuccess('card');
      }, 1500);
    }, 2000);
  };

  const handleSimulatePixPayment = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        onPaymentSuccess('pix');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 15 }}
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-neutral-950 border-b border-neutral-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h3 className="text-md font-bold text-white tracking-wide">Pagamento Integrado</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-white rounded-full hover:bg-neutral-850 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          /* SUCCESS STATE PANEL */
          <div className="p-8 text-center flex flex-col items-center justify-center space-y-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 10 }}
              className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400"
            >
              <CheckCircle className="w-10 h-10" />
            </motion.div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-white">Pagamento Confirmado!</h4>
              <p className="text-xs text-neutral-400">
                Seu horário com {barber.name.split(' ')[0]} foi agendado com sucesso.
              </p>
            </div>
            <div className="p-4 bg-neutral-950 rounded-lg w-full max-w-sm border border-neutral-850 text-left text-xs space-y-1.5 text-neutral-300">
              <p><span className="text-neutral-500">Serviço:</span> {service.name}</p>
              <p><span className="text-neutral-500">Data:</span> {date.split('-').reverse().join('/')} às {time}</p>
              <p><span className="text-neutral-500">Preço:</span> R$ {service.price.toFixed(2).replace('.', ',')}</p>
            </div>
          </div>
        ) : processing ? (
          /* PROCESSING STATE PANEL */
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-10 h-10 text-amber-500 animate-spin" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">Processando Transação</h4>
              <p className="text-xs text-neutral-400">Aguardando confirmação do banco integrado...</p>
            </div>
          </div>
        ) : (
          /* PAYMENT OPTIONS FORM PANEL */
          <div className="p-6 space-y-5">
            {/* Booking Tiny Recap */}
            <div className="bg-neutral-950 p-3.5 border border-neutral-850 rounded-lg flex justify-between items-center text-xs">
              <div>
                <p className="font-bold text-white">{service.name}</p>
                <p className="text-neutral-400 mt-0.5">Com {barber.name} • {date.split('-').reverse().join('/')} às {time}</p>
              </div>
              <p className="text-sm font-extrabold text-amber-500 shrink-0">
                R$ {service.price.toFixed(2).replace('.', ',')}
              </p>
            </div>

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-950 rounded-lg border border-neutral-855">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  paymentMethod === 'pix'
                    ? 'bg-amber-500 text-neutral-950 shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>PIX Dinâmico</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`py-2 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-amber-500 text-neutral-950 shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Cartão de Crédito</span>
              </button>
            </div>

            {/* PIX CONTENT */}
            {paymentMethod === 'pix' && (
              <div className="space-y-4 text-center">
                <div className="mx-auto w-36 h-36 bg-white p-2 rounded-lg flex items-center justify-center shadow-lg">
                  {/* Visual simulated QR code */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BarbeariaCristianoPixPaymentSimulated_${service.id}_${Date.now()}`}
                    alt="Pix QR Code"
                    className="w-32 h-32"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-neutral-400">Escaneie o QR Code acima ou use o Pix Copia e Cola abaixo</p>
                  <p className="text-[10px] text-amber-500/80 font-semibold flex items-center justify-center gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                    Este código expira em {formatTime(pixTimeLeft)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCopyPix}
                    className="flex-1 py-2 px-3 bg-neutral-950 border border-neutral-800 hover:bg-neutral-850 rounded-lg text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
                  >
                    <Copy className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{copiedPix ? 'Copiado!' : 'Copia e Cola'}</span>
                  </button>
                  <button
                    onClick={handleSimulatePixPayment}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-black tracking-wide flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/10 transition"
                  >
                    <span>Simular Confirmação Pix</span>
                  </button>
                </div>
              </div>
            )}

            {/* CREDIT CARD CONTENT */}
            {paymentMethod === 'card' && (
              <form onSubmit={handleSubmitCard} className="space-y-4">
                {/* Visual Card Component */}
                <div className="relative w-full h-36 bg-linear-to-tr from-amber-600 via-yellow-600 to-amber-800 rounded-xl p-4 shadow-xl text-white flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -z-0" />
                  
                  <div className="flex justify-between items-start z-10">
                    <span className="text-[10px] font-bold tracking-widest text-amber-100 uppercase">BARBEARIA CRISTIANO VIP</span>
                    <CreditCard className="w-6 h-6 text-amber-100" />
                  </div>

                  <div className="space-y-1 z-10">
                    <p className="text-md font-mono tracking-widest text-amber-50">
                      {cardNumber ? cardNumber : '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between text-[10px] text-amber-200">
                      <p className="uppercase truncate max-w-[200px]">
                        {cardName ? cardName : 'NOME DO TITULAR'}
                      </p>
                      <p>{cardExpiry ? cardExpiry : 'MM/AA'}</p>
                    </div>
                  </div>
                </div>

                {/* Secure warning info */}
                <div className="flex items-start gap-2 p-2.5 bg-amber-950/20 border border-amber-900/30 rounded-lg text-[10px] text-amber-400">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Este é um ambiente de testes integrado. Não digite dados de cartões reais. Você pode preencher qualquer número fictício para simular.</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      Número do Cartão
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={(e) => {
                        // format to card-like numbers
                        const val = e.target.value.replace(/\D/g, '').substring(0, 16);
                        const match = val.match(/.{1,4}/g);
                        setCardNumber(match ? match.join(' ') : val);
                      }}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder:text-neutral-700 focus:outline-hidden focus:border-amber-500"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      Nome no Cartão
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Cristiano R Santos"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder:text-neutral-700 focus:outline-hidden focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      Validade (MM/AA)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="12/29"
                      value={cardExpiry}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').substring(0, 4);
                        if (val.length >= 3) {
                          setCardExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
                        } else {
                          setCardExpiry(val);
                        }
                      }}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder:text-neutral-700 focus:outline-hidden focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      CVV / Cód. Segurança
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="123"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder:text-neutral-700 focus:outline-hidden focus:border-amber-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold tracking-wide rounded-lg hover:shadow-lg hover:shadow-amber-500/10 transition duration-200"
                >
                  Confirmar Pagamento R$ {service.price.toFixed(2).replace('.', ',')}
                </button>
              </form>
            )}

            {/* Secure Badges */}
            <div className="pt-4 border-t border-neutral-850 flex items-center justify-between text-[10px] text-neutral-500">
              <p>🔒 Conexão SSL Segura • Criptografado</p>
              <p>Cristiano Pay v2.1</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

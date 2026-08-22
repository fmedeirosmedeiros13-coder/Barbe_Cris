import { Barber, Service, Review } from './types';

export const BARBERS: Barber[] = [
  {
    id: 'b1',
    name: 'Cristiano Silva',
    role: 'Fundador & Master Barber',
    rating: 4.9,
    reviewsCount: 75, // Matching the "75 avaliações" from image
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150&h=150',
    specialties: ['Cortes Modernos', 'Fade Perfeito', 'Design de Barba', 'Pigmentação', 'Limpeza de Pele'],
    bio: 'Cristiano é o fundador da barbearia. Especialista em visagismo, corte de cabelo moderno e design de barba premium. Preza pela precisão e qualidade extrema.',
    workingHours: 'Terça a Sábado: 09h às 20h'
  }
];

export const SERVICES: Service[] = [
  {
    id: 's1',
    name: 'Cabelo',
    price: 41.00,
    duration: 40,
    description: 'Corte completo realizado com máquina ou tesoura, com finalização moderna adaptada ao seu estilo.',
    category: 'hair'
  },
  {
    id: 's2',
    name: 'Sobrancelha',
    price: 15.00,
    duration: 15,
    description: 'Design e alinhamento de sobrancelha na navalha, trazendo mais harmonia ao seu olhar.',
    category: 'other'
  },
  {
    id: 's3',
    name: 'Pezinho',
    price: 15.00,
    duration: 20,
    description: 'O pezinho é praticamente a alma do cabelo. Usamos uma lâmina descartável para garantir um acabamento perfeito.',
    category: 'hair'
  },
  {
    id: 's4',
    name: 'Fazer a barba desenhada com vaporizador',
    price: 40.00,
    duration: 40,
    description: 'Modelagem e barbear de respeito. Usamos um vaporizador de ozônio para abrir os poros e acalmar a pele.',
    category: 'beard'
  },
  {
    id: 's5',
    name: 'Barba rosto lizo',
    price: 35.00,
    duration: 20,
    description: 'Para você que deseja ter uma sensação de frescor e um rosto lisinho, feito na navalha e toalha.',
    category: 'beard'
  },
  {
    id: 's6',
    name: 'Bigode',
    price: 15.00,
    duration: 10,
    description: 'Pra você que gosta do seu bigode sempre alinhado. Cuidamos do contorno e hidratação para deixá-lo do seu jeito.',
    category: 'beard'
  },
  {
    id: 's7',
    name: 'Pigmentação',
    price: 20.00,
    duration: 20,
    description: 'Aplicação profissional de pigmento no cabelo ou barba para realçar o degradê e cobrir imperfeições.',
    category: 'other'
  },
  {
    id: 's8',
    name: 'Limpeza de pele',
    price: 30.00,
    duration: 30,
    description: 'Usamos um esfoliante premium para remover células mortas e limpar a pele junto com o vaporizador de ozônio.',
    category: 'other'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r1',
    userId: 'u_dummy1',
    userName: 'Roberto G.',
    barberId: 'b1',
    rating: 5,
    comment: 'O Cris é sensacional! Trabalho impecável no cabelo e na pigmentação. Recomendo de olhos fechados.',
    date: '22/08/2026'
  },
  {
    id: 'r2',
    userId: 'u_dummy2',
    userName: 'Thiago F.',
    barberId: 'b1',
    rating: 5,
    comment: 'Fazer a barba desenhada com o vaporizador é outra experiência, relaxamento total e pele macia!',
    date: '21/08/2026'
  },
  {
    id: 'r3',
    userId: 'u_dummy3',
    userName: 'Carlos M.',
    barberId: 'b1',
    rating: 5,
    comment: 'O pezinho e o corte de cabelo ficaram excelentes. Higienização de primeira e atendimento de alto nível.',
    date: '20/08/2026'
  }
];

export const TIME_SLOTS = [
  '09:00', '09:40', '10:20', '11:00', '11:40', '12:20', 
  '14:00', '14:40', '15:20', '16:00', '16:40', '17:20', 
  '18:00', '18:40', '19:20'
];

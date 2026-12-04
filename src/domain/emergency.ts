import { Linking } from 'react-native';

import type { IconName } from '../components/AppIcon';

export interface EmergencyContact {
  readonly id: string;
  readonly name: string;
  readonly number: string;
  readonly description: string;
  readonly icon: IconName;
  readonly iconColor: string;
  readonly backgroundColor: string;
  readonly buttonGradient: readonly string[];
  readonly status: 'ready' | 'pending';
  readonly reviewedAt: string;
  readonly sourceUrl: string;
}

export interface WarningSymptom {
  readonly id: string;
  readonly emoji: string;
  readonly label: string;
}

export interface FirstAidTopic {
  readonly id: string;
  readonly emoji: string;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly string[];
  readonly status: 'reviewed' | 'under_review';
}

export const EMERGENCY_CONTACTS: readonly EmergencyContact[] = [
  {
    id: 'samu',
    name: 'SAMU',
    number: '192',
    description: 'Atendimento Médico de Urgência',
    icon: 'health',
    iconColor: '#EF4444',
    backgroundColor: '#FEF2F2',
    buttonGradient: ['#EF4444', '#DC2626'],
    status: 'ready',
    reviewedAt: '2026-10-27',
    sourceUrl: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/samu-192',
  },
  {
    id: 'bombeiros',
    name: 'Bombeiros',
    number: '193',
    description: 'Emergências e Resgates',
    icon: 'flame',
    iconColor: '#EA580C',
    backgroundColor: '#FFF7ED',
    buttonGradient: ['#F97316', '#EA580C'],
    status: 'ready',
    reviewedAt: '2026-10-27',
    sourceUrl: 'https://www.gov.br/pt-br/servicos/acionar-corpo-de-bombeiros',
  },
  {
    id: 'policia',
    name: 'Polícia',
    number: '190',
    description: 'Segurança e Emergências',
    icon: 'prevention',
    iconColor: '#2563EB',
    backgroundColor: '#EFF6FF',
    buttonGradient: ['#2563EB', '#1D4ED8'],
    status: 'ready',
    reviewedAt: '2026-10-27',
    sourceUrl: 'https://www.gov.br/pt-br/servicos/acionar-policia-militar',
  },
  {
    id: 'cvv',
    name: 'CVV',
    number: '188',
    description: 'Apoio Emocional e Prevenção',
    icon: 'health',
    iconColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
    buttonGradient: ['#8B5CF6', '#7C3AED'],
    status: 'ready',
    reviewedAt: '2026-10-27',
    sourceUrl: 'https://www.cvv.org.br',
  },
];

export const WARNING_SYMPTOMS: readonly WarningSymptom[] = [
  { id: 'dor_peito', emoji: '💔', label: 'Dor intensa no peito' },
  { id: 'respirar', emoji: '😮‍💨', label: 'Dificuldade para respirar' },
  { id: 'sangramento', emoji: '🩸', label: 'Sangramento grave' },
  { id: 'desmaio_confusao', emoji: '😵', label: 'Desmaio ou confusão mental' },
  { id: 'queimadura_extensa', emoji: '🔥', label: 'Queimaduras extensas' },
  { id: 'convulsao', emoji: '⚡', label: 'Convulsões' },
];

export const FIRST_AID_TOPICS: readonly FirstAidTopic[] = [
  {
    id: 'engasgo',
    emoji: '🫁',
    title: 'Engasgo',
    description: 'Posicionamento e execução da Manobra de Heimlich, além de orientação em perda de consciência.',
    steps: [
      'Avalie se a pessoa consegue falar, tossir ou chorar. Se a tosse for eficaz, estimule-a a continuar tossindo.',
      'Se não conseguir respirar nem emitir som, posicione-se atrás dela, passe os braços ao redor da cintura e incline-a levemente para a frente.',
      'Execute a Manobra de Heimlich: feche uma mão acima do umbigo e, com a outra mão, comprima para dentro e para cima em "J".',
      'Se a pessoa perder a consciência, deite-a suavemente no chão, chame imediatamente o SAMU (192) e inicie a RCP com compressões torácicas.',
    ],
    status: 'under_review',
  },
  {
    id: 'queimadura',
    emoji: '🔥',
    title: 'Queimadura',
    description: 'Resfriamento com água corrente, remoção segura de objetos e proteção da lesão.',
    steps: [
      'Resfrie a área queimada imediatamente sob água corrente limpa e fria por 10 a 20 minutos.',
      'Remova com cuidado roupas soltas, anéis e sapatos perto da lesão. NUNCA puxe tecidos que estejam grudados na pele queimada.',
      'Proteja o local cobrindo suavemente com gaze estéril ou pano limpo e seco.',
      'NUNCA aplique manteiga, pasta de dente, óleo ou gelo. Em queimaduras extensas, chame imediatamente o SAMU (192).',
    ],
    status: 'under_review',
  },
  {
    id: 'desmaio',
    emoji: '😵',
    title: 'Desmaio',
    description: 'Posicionamento adequado, elevação das pernas e verificação da respiração.',
    steps: [
      'Deite a pessoa de costas em um local plano, seguro e bem ventilado.',
      'Eleve as pernas cerca de 30 cm do chão para favorecer o fluxo sanguíneo ao cérebro.',
      'Afrouxe roupas apertadas no pescoço, tórax e cintura e verifique se a pessoa respira normalmente.',
      'Não ofereça água ou alimentos para a pessoa inconsciente. Se não acordar em 1 minuto, ligue para o SAMU (192).',
    ],
    status: 'under_review',
  },
  {
    id: 'convulsao',
    emoji: '⚡',
    title: 'Convulsão',
    description: 'Proteção da cabeça, afastamento de perigos, controle de tempo e posição de segurança.',
    steps: [
      'Mantenha a calma e proteja a cabeça da pessoa usando algo macio (travesseiro, casaco ou pano).',
      'Afaste objetos duros, cortantes ou perigosos ao redor para evitar ferimentos.',
      'NUNCA tente imobilizar os movimentos e NUNCA coloque as mãos ou objetos dentro da boca da pessoa.',
      'Cronometre a crise. Quando os tremores pararem, deite a pessoa de lado (posição lateral de segurança) e chame o SAMU (192) se durar mais de 5 minutos.',
    ],
    status: 'under_review',
  },
];

export const EMERGENCY_EDUCATIONAL_DISCLAIMER =
  'As orientações possuem caráter estritamente educativo. Em qualquer situação de dúvida, suspeita de gravidade ou emergência, procure atendimento médico profissional imediatamente ou acione o SAMU (192).';

export function formatDialerAccessibilityLabel(name: string, number: string): string {
  return `Abrir discador: ${name}, ${number}`;
}

export async function openEmergencyDialer(number: string): Promise<{ success: boolean; error?: string }> {
  const url = `tel:${number}`;
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      return { success: false, error: 'Não foi possível abrir o discador neste aparelho.' };
    }
    await Linking.openURL(url);
    return { success: true };
  } catch {
    return { success: false, error: 'Não foi possível abrir o discador neste aparelho.' };
  }
}

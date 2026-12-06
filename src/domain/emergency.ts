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
  readonly sourceCheckedAt: string;
  readonly sourceUrl: string;
}

export interface FirstAidTopic {
  readonly id: string;
  readonly emoji: string;
  readonly title: string;
  readonly status: 'under_review';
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
    sourceCheckedAt: '2026-12-06',
    sourceUrl: 'https://www.gov.br/saude/pt-br/composicao/saes/samu-192',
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
    sourceCheckedAt: '2026-12-06',
    sourceUrl: 'https://www.sids.mg.gov.br/informacoes-e-servicos/atendimento-emergencias-policiais-e-bombeiro.html',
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
    sourceCheckedAt: '2026-12-06',
    sourceUrl: 'https://www.sids.mg.gov.br/informacoes-e-servicos/atendimento-emergencias-policiais-e-bombeiro.html',
  },
  {
    id: 'cvv',
    name: 'CVV',
    number: '188',
    description: 'Apoio emocional',
    icon: 'health',
    iconColor: '#8B5CF6',
    backgroundColor: '#F5F3FF',
    buttonGradient: ['#8B5CF6', '#7C3AED'],
    status: 'ready',
    sourceCheckedAt: '2026-12-06',
    sourceUrl: 'https://www.cvv.org.br/',
  },
];

export const FIRST_AID_PENDING_MESSAGE = 'As orientações deste tópico serão disponibilizadas após revisão pela equipe responsável.';
export const WARNING_REVIEW_NOTICE = 'Os alertas educativos desta seção estão em revisão e ainda não estão disponíveis.';

export const FIRST_AID_TOPICS: readonly FirstAidTopic[] = [
  { id: 'engasgo', emoji: '🫁', title: 'Engasgo', status: 'under_review' },
  { id: 'queimadura', emoji: '🔥', title: 'Queimadura', status: 'under_review' },
  { id: 'desmaio', emoji: '😵', title: 'Desmaio', status: 'under_review' },
  { id: 'convulsao', emoji: '⚡', title: 'Convulsão', status: 'under_review' },
];

export const EMERGENCY_EDUCATIONAL_DISCLAIMER =
  'As orientações possuem caráter estritamente educativo. Em qualquer situação de dúvida, suspeita de gravidade ou emergência, procure atendimento médico profissional imediatamente ou acione o SAMU (192).';

export function formatDialerAccessibilityLabel(name: string, number: string): string {
  return `Abrir discador: ${name}, ${number}`;
}

# Emergência — rascunho editorial não aprovado

Texto preservado da branch original do PR #21 (`31ed223`). Não importar no runtime.
Requer responsáveis, fontes e revisão humana antes de qualquer exibição clínica.
A conferência dos telefones não valida estes procedimentos.

```ts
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

```

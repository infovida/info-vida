import { Linking } from 'react-native';

import { EMERGENCY_CONTACTS } from '../domain/emergency';

export async function openEmergencyDialer(number: string): Promise<{ success: boolean; error?: string }> {
  if (!EMERGENCY_CONTACTS.some(contact => contact.number === number && contact.status === 'ready')) {
    return { success: false, error: 'Contato não disponível para abertura do discador.' };
  }
  try {
    // Package visibility may hide a capable dialer from canOpenURL. Handle the
    // explicit tel link directly; no CALL_PHONE permission or direct call is used.
    await Linking.openURL(`tel:${number}`);
    return { success: true };
  } catch {
    return { success: false, error: 'Não foi possível abrir o discador neste aparelho. O número continua disponível na tela.' };
  }
}

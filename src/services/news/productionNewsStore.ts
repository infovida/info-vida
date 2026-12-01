import AsyncStorage from '@react-native-async-storage/async-storage';

import snapshot from '../../../content/news/catalogue.json';
import { createNewsTransport } from './catalogueTransport';
import { createNewsCatalogueStore } from './newsCatalogueStore';

export const DEFAULT_NEWS_URL = 'https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json';
export function createProductionNewsStore() {
  const endpoint = process.env.EXPO_PUBLIC_NEWS_CATALOGUE_URL || DEFAULT_NEWS_URL;
  return createNewsCatalogueStore({ snapshot, storage: AsyncStorage,
    // Lazy construction means a bad optional URL cannot crash the bundled selection.
    loadRemote: () => createNewsTransport(endpoint)(),
  });
}

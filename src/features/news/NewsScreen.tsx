import type { ArticlesRepository } from '../../services/contracts';
import { DemoNewsScreen } from './DemoNewsScreen';
import { RealNewsScreen } from './RealNewsScreen';

/** Explicit demo injection is retained for historical regression tests; routes use real news. */
export function NewsScreen({ repository }: { repository?: ArticlesRepository }) {
  return repository ? <DemoNewsScreen repository={repository} /> : <RealNewsScreen />;
}

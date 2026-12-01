import type { ArticlesRepository } from '../../services/contracts';
import { DemoArticleScreen } from './DemoArticleScreen';
import { RealArticleScreen } from './RealArticleScreen';

export function ArticleScreen({ id, repository }: { id: string; repository?: ArticlesRepository }) {
  return repository ? <DemoArticleScreen id={id} repository={repository} /> : <RealArticleScreen key={id} id={id} />;
}

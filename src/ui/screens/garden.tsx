/** Screen "garden". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Garden({ params }: { params: Routes['garden'] }) {
  return <main data-screen="garden" data-params={JSON.stringify(params)} />;
}

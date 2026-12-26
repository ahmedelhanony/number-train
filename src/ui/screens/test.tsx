/** Screen "test". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Test({ params }: { params: Routes['test'] }) {
  return <main data-screen="test" data-params={JSON.stringify(params)} />;
}

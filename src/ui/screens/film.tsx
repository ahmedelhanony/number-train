/** Screen "film". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Film({ params }: { params: Routes['film'] }) {
  return <main data-screen="film" data-params={JSON.stringify(params)} />;
}

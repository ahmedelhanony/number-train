/** Screen "practice". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Practice({ params }: { params: Routes['practice'] }) {
  return <main data-screen="practice" data-params={JSON.stringify(params)} />;
}

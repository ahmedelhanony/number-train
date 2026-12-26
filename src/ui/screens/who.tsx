/** Screen "who". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Who({ params }: { params: Routes['who'] }) {
  return <main data-screen="who" data-params={JSON.stringify(params)} />;
}

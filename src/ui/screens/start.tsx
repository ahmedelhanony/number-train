/** Screen "start". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Start({ params }: { params: Routes['start'] }) {
  return <main data-screen="start" data-params={JSON.stringify(params)} />;
}

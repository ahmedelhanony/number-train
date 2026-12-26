/** Screen "start-point". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function StartPoint({ params }: { params: Routes['start-point'] }) {
  return <main data-screen="start-point" data-params={JSON.stringify(params)} />;
}

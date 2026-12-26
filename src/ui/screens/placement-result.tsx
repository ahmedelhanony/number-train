/** Screen "placement-result". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function PlacementResult({ params }: { params: Routes['placement-result'] }) {
  return <main data-screen="placement-result" data-params={JSON.stringify(params)} />;
}

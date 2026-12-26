/** Screen "placement". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Placement({ params }: { params: Routes['placement'] }) {
  return <main data-screen="placement" data-params={JSON.stringify(params)} />;
}

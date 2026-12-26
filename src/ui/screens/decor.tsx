/** Screen "decor". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Decor({ params }: { params: Routes['decor'] }) {
  return <main data-screen="decor" data-params={JSON.stringify(params)} />;
}

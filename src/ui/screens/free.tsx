/** Screen "free". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Free({ params }: { params: Routes['free'] }) {
  return <main data-screen="free" data-params={JSON.stringify(params)} />;
}

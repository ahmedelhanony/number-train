/** Screen "child". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Child({ params }: { params: Routes['child'] }) {
  return <main data-screen="child" data-params={JSON.stringify(params)} />;
}

/** Screen "parent". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Parent({ params }: { params: Routes['parent'] }) {
  return <main data-screen="parent" data-params={JSON.stringify(params)} />;
}

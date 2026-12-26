/** Screen "parent-code". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function ParentCode({ params }: { params: Routes['parent-code'] }) {
  return <main data-screen="parent-code" data-params={JSON.stringify(params)} />;
}

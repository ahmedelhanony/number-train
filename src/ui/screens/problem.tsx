/** Screen "problem". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Problem({ params }: { params: Routes['problem'] }) {
  return <main data-screen="problem" data-params={JSON.stringify(params)} />;
}

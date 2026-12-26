/** Screen "secrets". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Secrets({ params }: { params: Routes['secrets'] }) {
  return <main data-screen="secrets" data-params={JSON.stringify(params)} />;
}

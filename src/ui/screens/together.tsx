/** Screen "together". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Together({ params }: { params: Routes['together'] }) {
  return <main data-screen="together" data-params={JSON.stringify(params)} />;
}

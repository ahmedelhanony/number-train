/** Screen "certificate". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Certificate({ params }: { params: Routes['certificate'] }) {
  return <main data-screen="certificate" data-params={JSON.stringify(params)} />;
}

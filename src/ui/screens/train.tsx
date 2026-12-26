/** Screen "train". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Train({ params }: { params: Routes['train'] }) {
  return <main data-screen="train" data-params={JSON.stringify(params)} />;
}

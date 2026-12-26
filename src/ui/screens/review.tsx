/** Screen "review". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Review({ params }: { params: Routes['review'] }) {
  return <main data-screen="review" data-params={JSON.stringify(params)} />;
}

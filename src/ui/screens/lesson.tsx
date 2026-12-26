/** Screen "lesson". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Lesson({ params }: { params: Routes['lesson'] }) {
  return <main data-screen="lesson" data-params={JSON.stringify(params)} />;
}

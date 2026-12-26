/** Screen "lesson-result". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function LessonResult({ params }: { params: Routes['lesson-result'] }) {
  return <main data-screen="lesson-result" data-params={JSON.stringify(params)} />;
}

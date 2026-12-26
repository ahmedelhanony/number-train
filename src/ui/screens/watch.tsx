/** Screen "watch". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Watch({ params }: { params: Routes['watch'] }) {
  return <main data-screen="watch" data-params={JSON.stringify(params)} />;
}

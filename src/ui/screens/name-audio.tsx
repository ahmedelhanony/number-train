/** Screen "name-audio". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function NameAudio({ params }: { params: Routes['name-audio'] }) {
  return <main data-screen="name-audio" data-params={JSON.stringify(params)} />;
}

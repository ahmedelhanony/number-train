/** Screen "settings". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Settings({ params }: { params: Routes['settings'] }) {
  return <main data-screen="settings" data-params={JSON.stringify(params)} />;
}

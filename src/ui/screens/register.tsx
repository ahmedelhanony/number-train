/** Screen "register". Owner and rules: docs/SPLIT.md */
import type { Routes } from '../../app/routes';

export default function Register({ params }: { params: Routes['register'] }) {
  return <main data-screen="register" data-params={JSON.stringify(params)} />;
}

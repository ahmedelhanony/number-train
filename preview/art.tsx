import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { PrimItems } from '../src/shapes/PrimSvg';
import { SHEETS } from './art.sheets';

const sheet = SHEETS[new URLSearchParams(location.search).get('set') ?? 'fennok']!();
createRoot(document.getElementById('root')!).render(<svg viewBox={`0 0 ${sheet.w} ${sheet.h}`} width={sheet.w} height={sheet.h} style={{ display: 'block' }}><PrimItems items={sheet.items} /></svg>);

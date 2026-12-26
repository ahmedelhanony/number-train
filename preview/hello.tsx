import '../src/ui/tokens.css';
import { createRoot } from 'react-dom/client';
import { Button, Equation, FennokView, NumPad } from '../src/ui/kit';
import { ShapeView } from '../src/shapes/ShapeView';
import { spec } from '../src/shapes';
createRoot(document.getElementById('root')!).render(<div style={{ display: 'grid', gap: 12, justifyItems: 'center', padding: 12 }}>
  <FennokView pose="stand" /><Equation tokens={['8', '+', '5', '=', '?']} digits="arab" /><Equation tokens={['8', '+', '5', '=', '?']} digits="latn" values={['13']} />
  <ShapeView spec={spec('bed', { n: 7 })} lang="ar" digits="arab" /><Button>يلا نلعب</Button>
  <NumPad digits="arab" value="1" maxLen={3} onChange={() => {}} onDone={() => {}} labels={{ erase: 'امسح', done: 'تمام', remainder: 'والباقي' }} />
</div>);

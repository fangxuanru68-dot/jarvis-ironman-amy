import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function ArchiveProgress({ visited, onReset }: { visited: number; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return <div className="archive-progress"><span className="stony-label">MEMORY PROGRESS / {visited} OF 12 VISITED</span>
    {!confirming ? <Button variant="ghost" onClick={() => setConfirming(true)}>Reset AU Progress</Button> : <span className="archive-reset-confirm"><span>Reset chapters, letters and bonuses?</span><Button variant="outline" onClick={() => { onReset(); setConfirming(false); }}>Confirm reset</Button><Button variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button></span>}
  </div>;
}

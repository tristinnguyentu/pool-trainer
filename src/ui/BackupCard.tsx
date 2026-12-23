import { useRef, useState } from 'react';
import { downloadText } from './download';
import type { PracticeLog } from './hooks/usePracticeLog';

function backupName(): string {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, '0');
  return `pool-practice-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
}

export function BackupCard({ log }: { log: PracticeLog }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState('');

  const restore = async (file: File) => {
    try {
      setMessage(log.restore(await file.text()));
    } catch {
      setMessage('That file could not be opened. Nothing was changed.');
    }
  };

  return (
    <section className="card practice-card" aria-label="Backup">
      <h2>Backup</h2>
      <p>
        Your results are kept only in this browser, and browsers sometimes clear them. Download a backup now and then,
        or to move them to another device. Restoring adds to what is here.
      </p>
      <div className="practice-actions">
        <button
          type="button"
          className="btn"
          disabled={log.entries.length === 0}
          onClick={() => downloadText(backupName(), log.backup())}
        >
          Download backup
        </button>
        <button type="button" className="btn" onClick={() => inputRef.current?.click()}>
          Restore backup
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          hidden
          aria-label="Backup file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void restore(file);
            e.target.value = '';
          }}
        />
      </div>
      <p role="status">{message}</p>
    </section>
  );
}

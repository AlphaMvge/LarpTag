import { KeyRound, Loader2, Search, X } from 'lucide-react';
import { useState } from 'react';
import { getLocalVault, sanitizeSlug, verifyEditCodeWithFirestore } from '../lib/firebase';

interface EditUnlockModalProps {
  isOpen: boolean;
  cardId: string;
  displayName: string;
  onClose: () => void;
  onUnlocked: (editCode: string) => void;
}

export function EditUnlockModal({
  isOpen,
  cardId,
  displayName,
  onClose,
  onUnlocked,
}: EditUnlockModalProps) {
  const savedEntry = getLocalVault().find((item) => item.cardId === cardId);
  const [editCode, setEditCode] = useState(savedEntry?.editCode ?? '');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCode.trim()) return;
    setChecking(true);
    setError(null);
    try {
      const ok = await verifyEditCodeWithFirestore(cardId, editCode);
      if (!ok) {
        setError('That private edit code does not match this card. Check for typos and try again.');
        return;
      }
      onUnlocked(editCode.trim().toUpperCase());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify edit code right now.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-modal-title"
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="unlock-modal-title" className="font-display text-xl font-bold text-white">
              Unlock {displayName}
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Enter the private edit code generated when this card was saved.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="unlock-code-input" className="text-xs font-medium text-zinc-300">
              Private Edit Code
            </label>
            <input
              id="unlock-code-input"
              type="text"
              value={editCode}
              onChange={(e) => setEditCode(e.target.value.toUpperCase())}
              placeholder="e.g. SHADOW-4829-KESTREL"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm font-mono-code text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
              autoFocus
            />
          </div>

          {error && (
            <div className="text-xs text-rose-300 bg-rose-950/40 border border-rose-800/50 rounded-lg p-3">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white rounded-lg hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={checking || !editCode.trim()}
              className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-lg hover:bg-zinc-200 disabled:opacity-45 flex items-center gap-2"
            >
              {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{checking ? 'Verifying...' : 'Unlock Editor'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface LoadByCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCard: (cardId: string) => void;
}

export function LoadByCodeModal({ isOpen, onClose, onOpenCard }: LoadByCodeModalProps) {
  const [cardInput, setCardInput] = useState('');
  const vault = getLocalVault();

  if (!isOpen) return null;

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cardInput.trim();
    if (!raw) return;
    // Extract slug if full URL was pasted
    const parts = raw.split('/card/');
    const candidate = parts.length > 1 ? parts[1].split(/[?#]/)[0] : raw;
    const clean = sanitizeSlug(candidate);
    if (!clean) return;
    onOpenCard(clean);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-modal-title"
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="load-modal-title" className="font-display text-xl font-bold text-white">
              Open a Saved Card
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Paste a friend&apos;s card link or ID, or reopen a card saved on this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleOpen} className="flex gap-2">
          <input
            type="text"
            value={cardInput}
            onChange={(e) => setCardInput(e.target.value)}
            placeholder="Card ID or /card/chaparro link"
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
          />
          <button
            type="submit"
            disabled={!cardInput.trim()}
            className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-lg hover:bg-zinc-200 disabled:opacity-45 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Open</span>
          </button>
        </form>

        {vault.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <div className="text-xs font-medium text-zinc-400">Saved on this device</div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {vault.map((entry) => (
                <button
                  key={entry.cardId}
                  type="button"
                  onClick={() => {
                    onOpenCard(entry.cardId);
                    onClose();
                  }}
                  className="w-full text-left p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{entry.displayName}</div>
                    <div className="text-xs text-zinc-400 truncate">
                      /card/{entry.cardId} &middot; {entry.epithet || 'Dossier'}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-code text-zinc-400 flex items-center gap-1 shrink-0">
                    <KeyRound className="w-3 h-3" />
                    <span>{entry.editCode}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

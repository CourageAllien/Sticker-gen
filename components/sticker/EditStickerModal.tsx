'use client';

import { useState, useEffect } from 'react';
import { StickerWithVotes } from '@/types/sticker';

interface EditStickerModalProps {
  sticker: StickerWithVotes;
  onClose: () => void;
  onUpdate: (stickerId: string, newTitle: string) => void;
}

export default function EditStickerModal({ sticker, onClose, onUpdate }: EditStickerModalProps) {
  const [title, setTitle] = useState(sticker.title || '');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setTitle(sticker.title || '');
  }, [sticker.title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.trim() === sticker.title) {
      onClose();
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdate(sticker.id, title.trim());
      onClose();
    } catch (error) {
      console.error('Failed to update:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Sticker</h2>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="modal-input"
            placeholder="Enter sticker title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={100}
          />
          <div className="modal-actions">
            <button
              type="button"
              className="modal-btn secondary"
              onClick={onClose}
              disabled={isUpdating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="modal-btn primary"
              disabled={isUpdating || !title.trim()}
            >
              {isUpdating ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


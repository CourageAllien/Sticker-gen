'use client';

import { useState } from 'react';
import { db, tx, id } from '@/lib/instantdb/client';
import { useRouter } from 'next/navigation';

interface PostStickerModalProps {
  imageDataUrl: string;
  onClose: () => void;
}

export default function PostStickerModal({ imageDataUrl, onClose }: PostStickerModalProps) {
  const [title, setTitle] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const { user } = db.useAuth();
  const router = useRouter();

  const handlePost = async () => {
    if (!user || !imageDataUrl || !title.trim()) return;

    setIsPosting(true);
    try {
      await db.transact(
        tx.stickers[id()].update({
          imageUrl: imageDataUrl,
          title: title.trim(),
          createdAt: Date.now(),
          createdBy: user.id
        })
      );
      // Close modal and navigate to browse page with full refresh
      onClose();
      // Use window.location for a full page refresh to ensure data loads
      window.location.href = '/browse';
    } catch (error) {
      console.error('Failed to post sticker:', error);
      alert('Failed to post sticker. Please try again.');
      setIsPosting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Post Your Sticker</h2>
        </div>
        <form
          className="modal-form"
          onSubmit={(e) => {
            e.preventDefault();
            handlePost();
          }}
        >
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
              disabled={isPosting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="modal-btn primary"
              disabled={isPosting || !title.trim()}
            >
              {isPosting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


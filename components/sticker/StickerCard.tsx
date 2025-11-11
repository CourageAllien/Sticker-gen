'use client';

import { useState } from 'react';
import { StickerWithVotes } from '@/types/sticker';
import EditStickerModal from './EditStickerModal';

interface StickerCardProps {
  sticker: StickerWithVotes;
  onVote: (stickerId: string, voteType: 'upvote' | 'downvote') => void;
  onDelete: (stickerId: string) => void;
  onUpdate: (stickerId: string, newTitle: string) => void;
  canVote: boolean;
  isOwner: boolean;
}

export default function StickerCard({ 
  sticker, 
  onVote, 
  onDelete, 
  onUpdate, 
  canVote, 
  isOwner 
}: StickerCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const netVotes = sticker.upvotes - sticker.downvotes;

  return (
    <>
      <div className="sticker-card">
        {isOwner && (
          <div className="sticker-actions">
            <button
              className="edit-btn"
              onClick={() => setShowEditModal(true)}
              title="Edit sticker"
            >
              ✏️
            </button>
            <button
              className="delete-btn"
              onClick={() => onDelete(sticker.id)}
              title="Delete sticker"
            >
              🗑️
            </button>
          </div>
        )}
        <img src={sticker.imageUrl} alt={sticker.title || 'Sticker'} className="sticker-image" />
        <div className="sticker-info">
          {sticker.title && <div className="sticker-title">{sticker.title}</div>}
          <div className="sticker-meta">
            <span>{new Date(sticker.createdAt).toLocaleDateString()}</span>
            <div className="vote-buttons">
              <button
                className={`vote-btn upvote ${sticker.userVote === 'upvote' ? 'active' : ''}`}
                onClick={() => canVote && onVote(sticker.id, 'upvote')}
                disabled={!canVote}
                title={canVote ? 'Upvote' : 'Login to vote'}
              >
                ▲
              </button>
              <span className="vote-count">{netVotes}</span>
              <button
                className={`vote-btn downvote ${sticker.userVote === 'downvote' ? 'active' : ''}`}
                onClick={() => canVote && onVote(sticker.id, 'downvote')}
                disabled={!canVote}
                title={canVote ? 'Downvote' : 'Login to vote'}
              >
                ▼
              </button>
            </div>
          </div>
        </div>
      </div>
      {showEditModal && (
        <EditStickerModal
          sticker={sticker}
          onClose={() => setShowEditModal(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}


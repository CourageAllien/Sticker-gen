'use client';

import { db, tx, id } from '@/lib/instantdb/client';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import StickerCard from '@/components/sticker/StickerCard';

const STICKERS_PER_PAGE = 12;

export default function BrowsePage() {
  const { user } = db.useAuth();
  const router = useRouter();
  const [displayedCount, setDisplayedCount] = useState(STICKERS_PER_PAGE);
  const observerTarget = useRef<HTMLDivElement>(null);

  const { data, isLoading } = db.useQuery({
    stickers: {},
    votes: {}
  });

  const stickers = data?.stickers || [];
  const votes = data?.votes || [];

  const stickersWithVotes = useMemo(() => {
    return stickers.map((sticker: any) => {
      const stickerVotes = votes.filter((vote: any) => vote.stickerId === sticker.id);
      const upvotes = stickerVotes.filter((v: any) => v.type === 'upvote').length;
      const downvotes = stickerVotes.filter((v: any) => v.type === 'downvote').length;
      const netVotes = upvotes - downvotes;
      const userVote = user
        ? stickerVotes.find((v: any) => v.userId === user.id)?.type
        : undefined;

      return {
        ...sticker,
        upvotes,
        downvotes,
        netVotes,
        userVote,
        isOwner: user ? sticker.createdBy === user.id : false
      };
    }).sort((a: any, b: any) => {
      // Sort by net votes (upvotes - downvotes) descending, then by creation date
      if (b.netVotes !== a.netVotes) {
        return b.netVotes - a.netVotes;
      }
      return b.createdAt - a.createdAt;
    });
  }, [stickers, votes, user]);

  const displayedStickers = useMemo(() => {
    return stickersWithVotes.slice(0, displayedCount);
  }, [stickersWithVotes, displayedCount]);

  const hasMore = displayedCount < stickersWithVotes.length;

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      setDisplayedCount(prev => Math.min(prev + STICKERS_PER_PAGE, stickersWithVotes.length));
    }
  }, [hasMore, isLoading, stickersWithVotes.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loadMore, isLoading]);

  const handleVote = async (stickerId: string, voteType: 'upvote' | 'downvote') => {
    if (!user) {
      router.push('/login');
      return;
    }

    const existingVote = votes.find(
      (v: any) => v.stickerId === stickerId && v.userId === user.id
    );

    try {
      if (existingVote) {
        if (existingVote.type === voteType) {
          await db.transact(tx.votes[existingVote.id].delete());
        } else {
          await db.transact(
            tx.votes[existingVote.id].update({ type: voteType })
          );
        }
      } else {
        await db.transact(
          tx.votes[id()].update({
            stickerId,
            userId: user.id,
            type: voteType,
            createdAt: Date.now()
          })
        );
      }
    } catch (error) {
      console.error('Failed to vote:', error);
      alert('Failed to vote. Please try again.');
    }
  };

  const handleDelete = async (stickerId: string) => {
    if (!confirm('Are you sure you want to delete this sticker? This action cannot be undone.')) {
      return;
    }

    try {
      // Delete all votes for this sticker first, then delete the sticker
      const stickerVotes = votes.filter((v: any) => v.stickerId === stickerId);
      const transactions = [
        ...stickerVotes.map((vote: any) => tx.votes[vote.id].delete()),
        tx.stickers[stickerId].delete()
      ];
      await db.transact(transactions);
    } catch (error) {
      console.error('Failed to delete sticker:', error);
      alert('Failed to delete sticker. Please try again.');
    }
  };

  const handleUpdate = async (stickerId: string, newTitle: string) => {
    try {
      await db.transact(
        tx.stickers[stickerId].update({ title: newTitle.trim() })
      );
    } catch (error) {
      console.error('Failed to update sticker:', error);
      alert('Failed to update sticker. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="app-wrapper">
        <div className="gallery-container">
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading stickers...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">✨</span>
            Sticker Gallery
          </h1>
          <p className="app-subtitle">Browse and vote on community stickers</p>
        </div>
      </header>

      <main className="app-main">
        <div className="gallery-container">
          {stickersWithVotes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No stickers yet. Be the first to create one!</p>
            </div>
          ) : (
            <>
              <div className="gallery-grid">
                {displayedStickers.map((sticker: any) => (
                  <StickerCard
                    key={sticker.id}
                    sticker={sticker}
                    onVote={handleVote}
                    onDelete={handleDelete}
                    onUpdate={handleUpdate}
                    canVote={!!user}
                    isOwner={sticker.isOwner}
                  />
                ))}
              </div>
              {hasMore && (
                <div ref={observerTarget} className="loading-indicator">
                  <div className="loading-spinner"></div>
                  <span>Loading more stickers...</span>
                </div>
              )}
              {!hasMore && displayedStickers.length > 0 && (
                <div className="end-message">
                  You've reached the end! ({stickersWithVotes.length} {stickersWithVotes.length === 1 ? 'sticker' : 'stickers'})
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}


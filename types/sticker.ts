export interface Sticker {
  id: string;
  imageUrl: string;
  createdAt: number;
  createdBy: string;
  title?: string;
}

export interface Vote {
  id: string;
  stickerId: string;
  userId: string;
  type: 'upvote' | 'downvote';
  createdAt: number;
}

export interface StickerWithVotes extends Sticker {
  upvotes: number;
  downvotes: number;
  netVotes?: number;
  userVote?: 'upvote' | 'downvote';
  isOwner?: boolean;
}

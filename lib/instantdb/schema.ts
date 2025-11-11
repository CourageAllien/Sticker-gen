import { init, tx, id } from '@instantdb/react';

const APP_ID = process.env.NEXT_PUBLIC_INSTANTDB_APP_ID || 'f97c1492-0618-4233-a3b6-96c05c2f3354';

export type Schema = {
  stickers: {
    id: string;
    imageUrl: string;
    createdAt: number;
    createdBy: string;
    title?: string;
  };
  votes: {
    id: string;
    stickerId: string;
    userId: string;
    type: 'upvote' | 'downvote';
    createdAt: number;
  };
};

export const db = init<Schema>({ appId: APP_ID });
export { tx, id };


import type { Comment } from './components/CommentSection';

export interface Post {
    id: string;
    url: string;
    timestamp: any; // Firestore Timestamp or number
    votes: {
        ai: number;
        real: number;
    };
    userVote?: 'ai' | 'real';
    comments: Comment[];
    authorId: string;
    authorName: string;
    bettingPool: {
        ai: number; // Value in CREDITS
        real: number; // Value in CREDITS
    };
    bettingEndsAt: number; // Timestamp
    result?: 'real' | 'ai';
}

export interface Bet {
    id: string; // Document ID
    postId: string;
    userId: string;
    amount: number;
    choice: 'real' | 'ai';
    timestamp: any;
    claimed?: boolean;
}

import {
    doc,
    runTransaction,
    collection,
    getDocs
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export const getUserVotes = async (userId: string) => {
    if (!db) return {};

    const votesRef = collection(db, 'users', userId, 'votes');
    const snapshot = await getDocs(votesRef);

    const votes: Record<string, 'ai' | 'real'> = {};
    snapshot.forEach(doc => {
        votes[doc.id] = doc.data().type;
    });

    return votes;
};

export const castVote = async (postId: string, userId: string, type: 'ai' | 'real') => {
    if (!db) throw new Error("Firestore not initialized");

    const postRef = doc(db, 'posts', postId);
    const userVoteRef = doc(db, 'users', userId, 'votes', postId);

    await runTransaction(db, async (transaction) => {
        const userVoteDoc = await transaction.get(userVoteRef);

        if (userVoteDoc.exists()) {
            throw new Error("User already voted on this post");
        }

        const postDoc = await transaction.get(postRef);
        if (!postDoc.exists()) {
            throw new Error("Post does not exist");
        }

        const currentVotes = postDoc.data().votes || { ai: 0, real: 0 };

        transaction.update(postRef, {
            [`votes.${type}`]: currentVotes[type] + 1
        });

        transaction.set(userVoteRef, {
            type,
            timestamp: Date.now()
        });
    });
};

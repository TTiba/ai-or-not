import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    updateDoc,
    arrayUnion,
    arrayRemove
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Post } from '../types';
import type { Comment } from '../components/CommentSection';

const COLLECTION_NAME = 'posts';

export const subscribeToPosts = (callback: (posts: Post[]) => void) => {
    if (!db) return () => { };

    const q = query(collection(db, COLLECTION_NAME), orderBy('timestamp', 'desc'));

    return onSnapshot(q, (snapshot) => {
        const posts = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Post[];
        callback(posts);
    });
};

export const createPost = async (postData: Omit<Post, 'id' | 'votes' | 'comments' | 'bettingPool' | 'bettingEndsAt' | 'result'>) => {
    if (!db) throw new Error("Firestore not initialized");

    // Ensure plain objects for Firestore
    const cleanPost = {
        ...postData,
        comments: [], // Start empty
        votes: { ai: 0, real: 0 },
        bettingPool: { ai: 0, real: 0 },
        bettingEndsAt: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days from now
    };

    return await addDoc(collection(db, COLLECTION_NAME), cleanPost);
};

export const deletePost = async (postId: string) => {
    if (!db) throw new Error("Firestore not initialized");

    // Refund all bets associated with this post before deleting
    try {
        const { refundBetsForPost } = await import('./bettingService');
        await refundBetsForPost(postId);
    } catch (error) {
        console.error("Error refunding bets:", error);
        // We probably still want to proceed with delete, or throw? 
        // If refund fails, deleting might leave users without money. 
        // Let's throw to be safe, so user tries again.
        throw new Error("Falha ao reembolsar apostas. O post não foi deletado.");
    }

    await deleteDoc(doc(db, COLLECTION_NAME, postId));
};

export const addCommentToPost = async (postId: string, comment: Comment) => {
    if (!db) throw new Error("Firestore not initialized");

    const postRef = doc(db, COLLECTION_NAME, postId);
    await updateDoc(postRef, {
        comments: arrayUnion(comment)
    });
};

export const removeCommentFromPost = async (postId: string, comment: Comment) => {
    if (!db) throw new Error("Firestore not initialized");

    const postRef = doc(db, COLLECTION_NAME, postId);
    await updateDoc(postRef, {
        comments: arrayRemove(comment)
    });
};

import {
    collection,
    doc,
    runTransaction,
    Timestamp,
    increment,
    updateDoc,
    getDoc,
    query,
    where,
    getDocs,
    writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Post, Bet } from '../types';

export const refundBetsForPost = async (postId: string) => {
    if (!db) throw new Error("Firestore not initialized");

    console.log(`Starting refund for post ${postId}...`);

    // 1. Get all bets for this post
    const q = query(collection(db, 'bets'), where('postId', '==', postId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.log("No bets to refund.");
        return;
    }

    // 2. Prepare batch operation
    const batch = writeBatch(db);
    let opCount = 0;

    querySnapshot.forEach((betDoc) => {
        const betData = betDoc.data() as Bet;

        // Skip already refunded or claimed if necessary (though simple delete implies full revert)
        // Assuming we just want to reverse everything active

        // Refund user
        const userRef = doc(db, 'users', betData.userId);
        batch.update(userRef, {
            credits: increment(betData.amount)
        });

        // Mark bet as refunded (or delete it? marking is safer for history)
        // actually, let's delete it or status it. User said "aposta cancelada".
        // Let's delete it to keep it clean for this MVP, or stick to 'refunded' status if we had one.
        // Since Bet type doesn't have status, let's just delete the bet document to "cancel" it completely.
        batch.delete(betDoc.ref);

        opCount += 2; // 1 update + 1 delete
    });

    // Commit batch
    await batch.commit();
    console.log(`Refunded ${querySnapshot.size} bets.`);
};

export const placeBet = async (userId: string, postId: string, choice: 'real' | 'ai', amount: number) => {
    if (!db) throw new Error("Firestore not initialized");
    if (amount <= 0) throw new Error("Aposta deve ser maior que zero");

    const userRef = doc(db, 'users', userId);
    const postRef = doc(db, 'posts', postId);
    const betRef = doc(collection(db, 'bets')); // Auto-ID

    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        const postDoc = await transaction.get(postRef);

        if (!userDoc.exists()) {
            throw new Error("Usuário não encontrado");
        }
        if (!postDoc.exists()) {
            throw new Error("Postagem não encontrada");
        }

        const userData = userDoc.data();
        const currentCredits = userData.credits || 0;

        if (currentCredits < amount) {
            throw new Error("Créditos insuficientes");
        }

        const postData = postDoc.data() as Post;
        if (postData.bettingEndsAt < Date.now()) {
            throw new Error("Apostas encerradas para este post");
        }

        // Deduct credits from user
        transaction.update(userRef, {
            credits: increment(-amount)
        });

        // Add to post betting pool
        const poolField = `bettingPool.${choice}`;
        transaction.update(postRef, {
            [poolField]: increment(amount)
        });

        // Create bet record
        const betData: Omit<Bet, 'id'> = {
            userId,
            postId,
            amount,
            choice,
            timestamp: Timestamp.now(),
            claimed: false
        };
        transaction.set(betRef, betData);
    });
};

export const depositCredits = async (userId: string, amount: number) => {
    if (!db) throw new Error("Firestore not initialized");

    const userRef = doc(db, 'users', userId);

    // In a real app, we would verify txHash with Solana RPC
    // Here we just simulate reliability

    await updateDoc(userRef, {
        credits: increment(amount),
        // optionally store transaction history in a subcollection
    });
};

export const getUserCredits = async (userId: string): Promise<number> => {
    if (!db) return 0;
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
        return snap.data().credits || 0;
    }
    return 0;
}

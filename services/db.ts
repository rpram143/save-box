import { db } from './firebase';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, arrayUnion, arrayRemove, collection, addDoc, query, where, orderBy, collectionGroup, getDocs } from 'firebase/firestore';
import { Goal, Transaction } from '../types';

export interface UserProfile {
    phoneNumber: string;
    name?: string;
    university?: string;
    username?: string;
    password?: string;
    joinDate: string;
    customPiggyImage?: string | null;
    balance: number;
    monthlySavings?: number;
}

export interface PaymentRequest {
    id: string;
    userId: string;
    userName: string;
    amount: number;
    upiId: string;
    status: 'pending' | 'approved' | 'rejected';
    timestamp: string;
}

export interface WithdrawRequest {
    id: string;
    userId: string;
    userName: string;
    amount: number;
    upiId: string;
    status: 'pending' | 'approved' | 'rejected';
    timestamp: string;
}

// Collection References
const USERS_COLLECTION = 'users';

export const saveboxService = {
    // Sync User on Login (Create if new, Fetch if exists)
    syncUser: async (phoneNumber: string): Promise<{ isNew: boolean, profile: UserProfile }> => {
        const docRef = doc(db, USERS_COLLECTION, phoneNumber);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return { isNew: false, profile: docSnap.data() as UserProfile };
        } else {
            // New User - we will create the doc when they provide their name
            return {
                isNew: true,
                profile: {
                    phoneNumber,
                    joinDate: new Date().toISOString(),
                    balance: 0
                }
            };
        }
    },

    // Find user by username (for login)
    getUserByUsername: async (username: string): Promise<UserProfile | null> => {
        const q = query(collection(db, USERS_COLLECTION), where("username", "==", username));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            return querySnapshot.docs[0].data() as UserProfile;
        }
        return null;
    },

    // Create Profile for New User
    createProfile: async (phoneNumber: string, name: string, university: string, username: string, password?: string) => {
        const docRef = doc(db, USERS_COLLECTION, phoneNumber);
        const newProfile: UserProfile = {
            phoneNumber,
            name,
            university,
            username,
            password,
            joinDate: new Date().toISOString(),
            balance: 0,
            customPiggyImage: null
        };
        await setDoc(docRef, newProfile);
        return newProfile;
    },

    // Update Monthly Savings Goal
    updateMonthlySavings: async (phoneNumber: string, amount: number) => {
        const docRef = doc(db, USERS_COLLECTION, phoneNumber);
        await updateDoc(docRef, { monthlySavings: amount });
    },

    // Subscribe to User Profile (Real-time Balance/Name updates)
    subscribeProfile: (phoneNumber: string, callback: (data: UserProfile) => void) => {
        const docRef = doc(db, USERS_COLLECTION, phoneNumber);
        return onSnapshot(docRef, (doc) => {
            if (doc.exists()) {
                callback(doc.data() as UserProfile);
            }
        });
    },

    // --- GOALS ---

    // Add Goal
    addGoal: async (phoneNumber: string, goal: Goal) => {
        // Goals are a sub-collection
        const goalsRef = collection(db, USERS_COLLECTION, phoneNumber, 'goals');
        // We use the goal ID as the doc ID for easier updates
        await setDoc(doc(goalsRef, goal.id), goal);
    },

    // Update Goal
    updateGoal: async (phoneNumber: string, goal: Goal) => {
        const goalRef = doc(db, USERS_COLLECTION, phoneNumber, 'goals', goal.id);
        await setDoc(goalRef, goal, { merge: true });
    },

    // Delete Goal
    deleteGoal: async (phoneNumber: string, goalId: string) => {
        await updateDoc(doc(db, USERS_COLLECTION, phoneNumber, 'goals', goalId), { delete: true });
    },

    // Subscribe to Goals
    subscribeGoals: (phoneNumber: string, callback: (goals: Goal[]) => void) => {
        const goalsRef = collection(db, USERS_COLLECTION, phoneNumber, 'goals');
        return onSnapshot(goalsRef, (snapshot) => {
            const goals = snapshot.docs.map(doc => doc.data() as Goal);
            callback(goals);
        });
    },

    // --- TRANSACTIONS ---

    // Add Transaction
    addTransaction: async (phoneNumber: string, transaction: Transaction) => {
        const txRef = collection(db, USERS_COLLECTION, phoneNumber, 'transactions');
        await setDoc(doc(txRef, transaction.id), transaction);

        // Also update main balance
        const userRef = doc(db, USERS_COLLECTION, phoneNumber);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const currentBalance = userSnap.data().balance || 0;
            const newBalance = transaction.type === 'credit'
                ? currentBalance + transaction.amount
                : currentBalance - transaction.amount;

            await updateDoc(userRef, { balance: newBalance });
        }
    },

    // Subscribe to Transactions
    subscribeTransactions: (phoneNumber: string, callback: (txs: Transaction[]) => void) => {
        const txRef = collection(db, USERS_COLLECTION, phoneNumber, 'transactions');
        const q = query(txRef);
        return onSnapshot(q, (snapshot) => {
            const txs = snapshot.docs.map(doc => doc.data() as Transaction);
            txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            callback(txs);
        });
    },

    subscribeAllUsers: (callback: (users: UserProfile[]) => void) => {
        const usersRef = collection(db, USERS_COLLECTION);
        return onSnapshot(usersRef, (snapshot) => {
            const users = snapshot.docs.map(doc => doc.data() as UserProfile);
            callback(users);
        });
    },

    subscribeAllTransactions: (callback: (txs: (Transaction & { userId?: string })[]) => void) => {
        const txsRef = collectionGroup(db, 'transactions');
        return onSnapshot(txsRef, (snapshot) => {
            const txs = snapshot.docs.map(doc => {
                const data = doc.data() as Transaction;
                // Path format: users/{phoneNumber}/transactions/{transactionId}
                const pathParts = doc.ref.path.split('/');
                const userId = pathParts[1];
                return { ...data, userId };
            });
            txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            callback(txs);
        });
    },

    // --- PAYMENT REQUESTS (Phase 7) ---
    createPaymentRequest: async (userId: string, userName: string, amount: number, upiId: string) => {
        const requestsRef = collection(db, 'payment_requests');
        const newRequest: Omit<PaymentRequest, 'id'> = {
            userId,
            userName,
            amount,
            upiId,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        const docRef = await addDoc(requestsRef, newRequest);
        return docRef.id;
    },

    subscribePaymentRequests: (callback: (requests: PaymentRequest[]) => void) => {
        const requestsRef = collection(db, 'payment_requests');
        const q = query(requestsRef, where('status', '==', 'pending'));
        return onSnapshot(q, (snapshot) => {
            const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PaymentRequest));
            // Sort in memory to avoid indexing requirements
            requests.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
            callback(requests);
        });
    },

    // Add a sub-listener for a specific request (for the user side success popup)
    subscribeToRequest: (requestId: string, callback: (request: PaymentRequest | WithdrawRequest) => void) => {
        // This handles both payment and withdraw requests if they share the same collection or logic
        // For simplicity, we check both collections if they were separate, but here we can check the ID in both or use a combined one.
        // Let's assume they are separate collections for better organization.
        const docRef = doc(db, 'payment_requests', requestId);
        const unsub = onSnapshot(docRef, (doc) => {
            if (doc.exists()) {
                callback({ id: doc.id, ...doc.data() } as PaymentRequest);
            }
        });

        const docRefW = doc(db, 'withdraw_requests', requestId);
        const unsubW = onSnapshot(docRefW, (doc) => {
            if (doc.exists()) {
                callback({ id: doc.id, ...doc.data() } as WithdrawRequest);
            }
        });

        return () => { unsub(); unsubW(); };
    },

    approvePaymentRequest: async (request: PaymentRequest) => {
        // 1. Update request status
        const requestRef = doc(db, 'payment_requests', request.id);
        await updateDoc(requestRef, { status: 'approved' });

        // 2. Add Transaction to User's Ledger
        const transaction: Transaction = {
            id: `pay_${Date.now()}`,
            title: 'QR Deposit (Verified)',
            date: new Date().toISOString(),
            amount: request.amount,
            type: 'credit',
            category: 'deposit'
        };
        await saveboxService.addTransaction(request.userId, transaction);
    },

    rejectPaymentRequest: async (requestId: string) => {
        const requestRef = doc(db, 'payment_requests', requestId);
        await updateDoc(requestRef, { status: 'rejected' });
    },

    // --- WITHDRAW REQUESTS ---
    createWithdrawRequest: async (userId: string, userName: string, amount: number, upiId: string) => {
        const requestsRef = collection(db, 'withdraw_requests');
        const newRequest: Omit<WithdrawRequest, 'id'> = {
            userId,
            userName,
            amount,
            upiId,
            status: 'pending',
            timestamp: new Date().toISOString()
        };
        const docRef = await addDoc(requestsRef, newRequest);
        return docRef.id;
    },

    subscribeWithdrawRequests: (callback: (requests: WithdrawRequest[]) => void) => {
        const requestsRef = collection(db, 'withdraw_requests');
        const q = query(requestsRef, where('status', '==', 'pending'));
        return onSnapshot(q, (snapshot) => {
            const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawRequest));
            requests.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
            callback(requests);
        });
    },

    approveWithdrawRequest: async (request: WithdrawRequest) => {
        // 1. Update request status
        const requestRef = doc(db, 'withdraw_requests', request.id);
        await updateDoc(requestRef, { status: 'approved' });

        // 2. Add Transaction to User's Ledger (Debit)
        const transaction: Transaction = {
            id: `wdth_${Date.now()}`,
            title: 'Withdrawal (Approved)',
            date: new Date().toISOString(),
            amount: request.amount,
            type: 'debit',
            category: 'withdrawal'
        };
        await saveboxService.addTransaction(request.userId, transaction);
    },

    rejectWithdrawRequest: async (requestId: string) => {
        const requestRef = doc(db, 'withdraw_requests', requestId);
        await updateDoc(requestRef, { status: 'rejected' });
    }
};

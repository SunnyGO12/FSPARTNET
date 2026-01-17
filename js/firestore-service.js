import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

// Add Transaction
export const addTransaction = async (userId, transaction) => {
    try {
        const docRef = await addDoc(collection(db, "transactions"), {
            userId,
            ...transaction,
            date: new Date().toISOString() // Standard format
        });
        return docRef.id;
    } catch (e) {
        console.error("Error adding transaction: ", e);
        throw e;
    }
};

// Get User Transactions
export const getUserTransactions = async (userId) => {
    const q = query(
        collection(db, "transactions"),
        where("userId", "==", userId),
        orderBy("date", "desc")
    );

    const querySnapshot = await getDocs(q);
    const transactions = [];
    querySnapshot.forEach((doc) => {
        transactions.push({ id: doc.id, ...doc.data() });
    });
    return transactions;
};

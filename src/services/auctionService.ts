import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  runTransaction,
  Timestamp,
  limit
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../lib/firebase';
import { Auction, Bid } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const auctionService = {
  // Create a new auction
  createAuction: async (auctionData: Omit<Auction, 'id' | 'createdAt' | 'currentBid' | 'highestBidderId' | 'status'>, imageFile: File) => {
    try {
      // 1. Upload image
      const storageRef = ref(storage, `auctions/${Date.now()}_${imageFile.name}`);
      await uploadBytes(storageRef, imageFile);
      const imageUrl = await getDownloadURL(storageRef);

      // 2. Save to Firestore
      const auction: Omit<Auction, 'id'> = {
        ...auctionData,
        imageUrl,
        currentBid: auctionData.startingPrice,
        highestBidderId: null,
        status: 'active',
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'auctions'), auction);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'auctions');
    }
  },

  // Get active auctions
  getActiveAuctions: (callback: (auctions: Auction[]) => void) => {
    const q = query(
      collection(db, 'auctions'), 
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const auctions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Auction[];
      callback(auctions);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'auctions');
    });
  },

  // Get auction by ID
  getAuction: async (id: string) => {
    try {
      const docRef = doc(db, 'auctions', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Auction;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `auctions/${id}`);
    }
  },

  // Place a bid
  placeBid: async (auctionId: string, amount: number, bidderName: string) => {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error("User must be logged in to bid");

    try {
      await runTransaction(db, async (transaction) => {
        const auctionRef = doc(db, 'auctions', auctionId);
        const auctionDoc = await transaction.get(auctionRef);

        if (!auctionDoc.exists()) throw new Error("Auction does not exist");
        const auctionData = auctionDoc.data() as Auction;

        if (auctionData.status !== 'active') throw new Error("Auction is no longer active");
        if (amount <= auctionData.currentBid) throw new Error("Bid must be higher than current bid");
        if (Timestamp.now().toMillis() > auctionData.endTime.toMillis()) throw new Error("Auction has expired");

        // Prepare bid data
        const bidRef = doc(collection(db, `auctions/${auctionId}/bids`));
        const bidData = {
          auctionId,
          bidderId: userId,
          bidderName,
          amount,
          createdAt: serverTimestamp(),
        };

        // Update auction
        const updates: Partial<Auction> = {
          currentBid: amount,
          highestBidderId: userId,
          highestBidderName: bidderName
        };

        // If target reached, mark as sold
        if (amount >= auctionData.reservePrice) {
          updates.status = 'sold';
        }

        transaction.set(bidRef, bidData);
        transaction.update(auctionRef, updates);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `auctions/${auctionId}/bids`);
    }
  },

  // Subscribe to bids for an auction
  subscribeToBids: (auctionId: string, callback: (bids: Bid[]) => void) => {
    const q = query(
      collection(db, `auctions/${auctionId}/bids`),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      const bids = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Bid[];
      callback(bids);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `auctions/${auctionId}/bids`);
    });
  }
};

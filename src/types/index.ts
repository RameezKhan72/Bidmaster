export type UserRole = 'admin' | 'free';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
  createdAt?: any;
}

export type AuctionStatus = 'active' | 'sold' | 'ended';

export interface Auction {
  id: string;
  sellerId: string;
  sellerName?: string;
  title: string;
  description: string;
  imageUrl: string;
  startingPrice: number;
  reservePrice: number;
  currentBid: number;
  highestBidderId?: string | null;
  highestBidderName?: string | null;
  status: AuctionStatus;
  endTime: any; // Firestore Timestamp
  createdAt: any; // Firestore Timestamp
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderId: string;
  bidderName: string;
  amount: number;
  createdAt: any; // Firestore Timestamp
}

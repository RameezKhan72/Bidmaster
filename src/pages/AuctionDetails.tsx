import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auctionService } from '@/services/auctionService';
import { Auction, Bid } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Gavel, Clock, User, History, AlertCircle, Globe, Zap, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Timestamp } from 'firebase/firestore';

export default function AuctionDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!id) return;

    auctionService.getAuction(id).then(data => {
      if (!data) {
        toast.error("Auction not found");
        navigate('/');
        return;
      }
      setAuction(data);
      setBidAmount(data.currentBid + 500);
      setLoading(false);
    });

    const unsubscribeBids = auctionService.subscribeToBids(id, (newBids) => {
      setBids(newBids);
      if (newBids.length > 0) {
        setAuction(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            currentBid: newBids[0].amount,
            highestBidderId: newBids[0].bidderId,
            highestBidderName: newBids[0].bidderName
          };
        });
      }
    });

    return () => unsubscribeBids();
  }, [id, navigate]);

  useEffect(() => {
    if (!auction?.endTime) return;
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const future = auction.endTime.toMillis();
      const diff = future - now;
      
      if (diff <= 0) {
        setTimeLeft("Ended");
        clearInterval(interval);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${mins}m ${secs}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [auction]);

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to place a bid");
      return;
    }
    if (!id || !auction) return;

    if (bidAmount <= auction.currentBid) {
      toast.error("Your bid must be higher than the current bid");
      return;
    }

    setSubmitting(true);
    try {
      await auctionService.placeBid(id, bidAmount, user.name);
      toast.success("Bid placed successfully!");
      setBidAmount(bidAmount + 500);
    } catch (error: any) {
      toast.error("Failed to place bid: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
    </div>
  );
  if (!auction) return null;

  const isSold = auction.status === 'sold' || auction.status === 'ended';

  return (
    <div className="bg-background min-h-screen pt-12 pb-24">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Left Column: Massive Image & Proof */}
          <div className="lg:col-span-7 space-y-12">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-square overflow-hidden rounded-[3rem] border-8 border-white shadow-2xl bg-muted group"
            >
              <img 
                src={auction.imageUrl} 
                alt={auction.title} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute top-8 left-8 rounded-full bg-black/60 backdrop-blur-xl px-6 py-2.5 text-xs font-black text-white flex items-center gap-2 border border-white/20">
                <Clock className="h-4 w-4" />
                {timeLeft}
              </div>
            </motion.div>
            
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-none uppercase">{auction.title}</h1>
                <div className="flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-black text-muted-foreground uppercase leading-none mb-1">Authenticated Seller</span>
                      <span className="font-bold">{auction.sellerName || 'Verified Agent'}</span>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-muted hidden md:block" />
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-black text-muted-foreground uppercase leading-none mb-1">Global Shipping</span>
                      <span className="font-bold">Available</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="prose prose-zinc max-w-none">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground mb-4">Provenance & Specs</h3>
                <p className="text-xl text-muted-foreground font-medium leading-relaxed italic">
                  "{auction.description}"
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: High Intensity Controls */}
          <div className="lg:col-span-5 space-y-8">
            <div className="rounded-[2.5rem] bg-foreground text-background p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full pointer-events-none" />
              
              <div className="relative z-10 space-y-10">
                <div className="flex items-end justify-between">
                  <div className="space-y-1">
                    <div className="text-[10px] font-black text-background/40 uppercase tracking-[0.2em]">
                      {isSold ? 'Hammer Price' : 'Current Value'}
                    </div>
                    <div className="text-6xl font-black text-primary flex items-baseline">
                      <span className="text-2xl mr-1">Rs.</span>
                      {auction.currentBid.toLocaleString()}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${isSold ? 'bg-red-500 text-white' : 'bg-primary text-primary-foreground'}`}>
                      {auction.status}
                    </div>
                  </div>
                </div>

                {!isSold && (
                  <form onSubmit={handleBid} className="space-y-6">
                    <div className="relative group">
                      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-background/30 group-focus-within:text-primary transition-colors">Rs.</div>
                      <input
                        type="number"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(Number(e.target.value))}
                        min={auction.currentBid + 1}
                        className="w-full rounded-3xl bg-background/5 border border-background/10 py-8 pl-16 pr-8 text-3xl font-black outline-none focus:ring-4 focus:ring-primary/20 focus:bg-background/10 transition-all text-background"
                        placeholder="0.00"
                        disabled={submitting}
                      />
                    </div>
                    
                    <AnimatePresence>
                      {bidAmount >= auction.reservePrice && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="rounded-2xl bg-primary/10 border border-primary/20 p-4 flex gap-3 items-center"
                        >
                          <Zap className="h-5 w-5 text-primary shrink-0" />
                          <p className="text-xs font-bold text-primary">Target price met. Placing this bid will trigger an instant win!</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="submit"
                      disabled={submitting || !user}
                      className="w-full rounded-3xl bg-primary py-8 font-black text-xl text-primary-foreground shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-6 w-6 animate-spin" />
                          Validating...
                        </>
                      ) : (
                        <>
                          PLACE A BID
                          <ArrowRight className="h-6 w-6" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {auction.highestBidderId && (
                  <div className="flex items-center gap-4 py-6 border-t border-background/10">
                    <div className="h-12 w-12 rounded-2xl bg-background/5 flex items-center justify-center">
                      <Gavel className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-black text-background/40 uppercase tracking-[0.2em] leading-none mb-1">Front-Runner</span>
                      <span className="text-lg font-bold text-background capitalize">{auction.highestBidderName}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Live Feed / Bid History */}
            <div className="rounded-[2.5rem] border bg-card p-10 shadow-xl space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <History className="h-6 w-6 text-primary" />
                  Live Activity
                </h3>
                <span className="text-[10px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-widest">{bids.length} Bids</span>
              </div>
              
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {bids.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="h-16 w-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                         <AlertCircle className="h-8 w-8 text-muted-foreground opacity-20" />
                      </div>
                      <p className="font-bold text-muted-foreground italic">Be the first to bid on this exclusive asset.</p>
                    </div>
                  ) : (
                    bids.map((bid, idx) => (
                      <motion.div
                        key={bid.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center justify-between group ${idx === 0 ? 'scale-105' : 'opacity-60'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm transition-all ${idx === 0 ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-muted-foreground'}`}>
                            {bids.length - idx}
                          </div>
                          <div>
                            <p className="font-black capitalize">{bid.bidderName}</p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">
                              {bid.createdAt?.toDate()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-xl font-black ${idx === 0 ? 'text-primary' : ''}`}>
                            Rs. {bid.amount.toLocaleString()}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// End of file

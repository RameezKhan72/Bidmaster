import React, { useEffect, useState } from 'react';
import { auctionService } from '@/services/auctionService';
import { Auction } from '@/types';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Gavel, Clock, ArrowRight, Zap, Shield, Globe } from 'lucide-react';

export default function Home() {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auctionService.getActiveAuctions((data) => {
      setAuctions(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getTimeLeft = (endTime: any) => {
    if (!endTime) return "N/A";
    const now = new Date().getTime();
    const future = endTime.toMillis();
    const diff = future - now;
    
    if (diff <= 0) return "Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-2xl"></div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-48">
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ duration: 8, repeat: Infinity, delay: 2 }}
            className="absolute top-[10%] -right-[5%] w-[40%] h-[40%] bg-accent/20 blur-[100px] rounded-full"
          />
        </div>

        <div className="container relative z-10 mx-auto px-4 text-center max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold tracking-wide uppercase mb-6 border border-primary/20">
              <Zap className="h-4 w-4" />
              Live & Decentralized Auctions
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-foreground leading-[0.95] mb-8">
              BID ON THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-accent">EXTRAORDINARY.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 font-medium leading-relaxed">
              Experience the thrill of real-time bidding on world-class items. 
              Secure, transparent, and built for true collectors.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/create-auction"
                className="group relative inline-flex items-center justify-center px-10 py-5 font-black text-xl rounded-full bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
              >
                Start Selling
                <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#live-auctions"
                className="inline-flex items-center justify-center px-10 py-5 font-black text-xl rounded-full border-2 border-primary/20 hover:bg-primary/5 transition-all"
              >
                Browse Items
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="container mx-auto px-4 py-24 border-y bg-muted/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="text-center md:text-left space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mx-auto md:mx-0">
              <Shield className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Secure Transactions</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Escrow-backed payments and verified seller identities ensure every win is safe.</p>
          </div>
          <div className="text-center md:text-left space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mx-auto md:mx-0">
              <Clock className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Real-time Bidding</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Zero-latency bidding engine provides instant feedback as prices climb.</p>
          </div>
          <div className="text-center md:text-left space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mx-auto md:mx-0">
              <Globe className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Global Reach</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Connect with buyers and sellers from around the world on a single platform.</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-24">
        <section id="live-auctions" className="space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-12">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-black flex items-center gap-4">
                <Gavel className="h-10 w-10 text-primary" />
                Live Auctions
              </h2>
              <p className="text-muted-foreground font-medium max-w-xl">
                Discover the latest items listed by our community and start your bid before time runs out.
              </p>
            </div>
            <div className="flex gap-2">
              <button className="px-6 py-3 rounded-full bg-muted font-bold text-sm hover:bg-primary hover:text-primary-foreground transition-all">All Items</button>
              <button className="px-6 py-3 rounded-full bg-muted font-bold text-sm hover:bg-primary hover:text-primary-foreground transition-all">Hot</button>
              <button className="px-6 py-3 rounded-full bg-muted font-bold text-sm hover:bg-primary hover:text-primary-foreground transition-all">New</button>
            </div>
          </div>

          {auctions.length === 0 ? (
            <div className="rounded-[3rem] border-2 border-dashed p-32 text-center bg-muted/10">
              <div className="h-20 w-20 rounded-full bg-muted mx-auto flex items-center justify-center mb-6">
                <Package className="h-10 w-10 text-muted-foreground opacity-50" />
              </div>
              <p className="text-xl font-bold text-muted-foreground">The market is currently quiet.</p>
              <p className="text-muted-foreground mt-2">Check back later or list your own item!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {auctions.map((auction, idx) => (
                <motion.div
                  key={auction.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="group relative flex flex-col overflow-hidden rounded-[2.5rem] border bg-card transition-all hover:translate-y-[-10px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                    <img
                      src={auction.imageUrl}
                      alt={auction.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-6 left-6 rounded-full bg-black/60 px-4 py-2 text-xs font-black text-white backdrop-blur-md flex items-center gap-2 border border-white/20">
                      <Clock className="h-3.5 w-3.5" />
                      {getTimeLeft(auction.endTime)}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                       <Link 
                          to={`/auction/${auction.id}`}
                          className="w-full py-4 text-center bg-white text-black font-black rounded-2xl shadow-xl active:scale-95 transition-all"
                       >
                         View Details
                       </Link>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-8">
                    <div className="flex-1 space-y-2">
                       <h3 className="text-xl font-black leading-none group-hover:text-primary transition-colors">
                        {auction.title}
                       </h3>
                       <p className="text-sm text-muted-foreground line-clamp-1 font-medium">
                        by {auction.sellerName || 'Verified Seller'}
                       </p>
                    </div>
                    
                    <div className="mt-8 pt-8 border-t flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Curr. Bid</span>
                        <div className="text-2xl font-black text-primary flex items-baseline">
                          <span className="text-sm mr-0.5">Rs.</span>
                          {auction.currentBid.toLocaleString()}
                        </div>
                      </div>
                      <Link
                        to={`/auction/${auction.id}`}
                        className="h-12 w-12 rounded-2xl bg-muted group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-all"
                      >
                        <ArrowRight className="h-6 w-6" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CTA Footer Section */}
      <section className="container mx-auto px-4 py-24 mb-12">
        <div className="rounded-[3.5rem] bg-foreground text-background p-12 md:p-20 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/10 blur-[100px] pointer-events-none" />
           <div className="relative z-10 max-w-xl">
              <h2 className="text-4xl md:text-5xl font-black leading-[1.1] mb-6">READY TO LIQUIDATE YOUR ASSETS?</h2>
              <p className="text-background/60 mb-10 text-lg">Join thousands of collectors and sellers who trust our platform for high-value auctions.</p>
              <Link 
                to="/create-auction" 
                className="inline-flex h-16 items-center px-10 rounded-full bg-primary text-primary-foreground font-black hover:scale-105 transition-all"
              >
                List Your First Item
              </Link>
           </div>
        </div>
      </section>
    </div>
  );
}

const Package = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
    <path d="m7.5 4.27 9 5.15"/>
    <path d="M3.29 7L12 12l8.71-5"/>
    <path d="M12 12v9"/>
  </svg>
);

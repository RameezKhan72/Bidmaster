import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionService } from '@/services/auctionService';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'motion/react';
import { ImagePlus, Loader2, Target, Calendar, Info, X, ArrowRight, User } from 'lucide-react';
import { toast } from 'sonner';
import { Timestamp } from 'firebase/firestore';

export default function CreateAuction() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startingPrice, setStartingPrice] = useState<number>(0);
  const [reservePrice, setReservePrice] = useState<number>(0);
  const [durationInHours, setDurationInHours] = useState<number>(24);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to create an auction");
      return;
    }
    if (!image) {
      toast.error("Please upload an image");
      return;
    }
    if (reservePrice < startingPrice) {
      toast.error("Reserve price cannot be lower than starting price");
      return;
    }

    setLoading(true);
    try {
      const endTime = new Date();
      endTime.setHours(endTime.getHours() + durationInHours);

      const auctionId = await auctionService.createAuction({
        sellerId: user.id,
        sellerName: user.name,
        title,
        description,
        imageUrl: '', // Will be handled by service
        startingPrice,
        reservePrice,
        endTime: Timestamp.fromDate(endTime),
      }, image);

      toast.success("Auction created successfully!");
      navigate(`/auction/${auctionId}`);
    } catch (error: any) {
      toast.error("Failed to create auction: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
           <User className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-black">LOGIN REQUIRED</h2>
        <p className="text-muted-foreground mt-2 max-w-xs mx-auto">You need to be part of the community to start listing items.</p>
        <button className="mt-8 bg-primary text-primary-foreground px-8 py-3 rounded-full font-bold">Connect Wallet / Login</button>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen pt-12 pb-24">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="mb-12">
          <h1 className="text-5xl font-black tracking-tight leading-none">SELL YOUR <span className="text-primary italic">ASSETS.</span></h1>
          <p className="text-muted-foreground mt-4 text-lg font-medium">Reach global collectors in minutes.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-12">
          {/* Image Upload Area */}
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">01. Media Assets</label>
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full font-bold">REQUIRED</span>
            </div>
            
            <div 
              className={`relative group h-[400px] w-full overflow-hidden rounded-[2.5rem] border-2 border-dashed border-muted-foreground/20 transition-all hover:border-primary/50 bg-muted/20 flex items-center justify-center ${imagePreview ? 'border-none p-0' : 'p-8'}`}
            >
              {imagePreview ? (
                <div className="relative h-full w-full">
                  <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button 
                      type="button"
                      onClick={() => { setImage(null); setImagePreview(null); }}
                      className="h-14 w-14 rounded-full bg-red-500 text-white shadow-xl flex items-center justify-center hover:scale-110 transition-transform"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center text-center">
                  <div className="rounded-3xl bg-white shadow-2xl p-6 mb-6 group-hover:scale-110 transition-transform">
                    <ImagePlus className="h-10 w-10 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <span className="block text-xl font-black">Upload Item Photo</span>
                    <span className="block text-sm text-muted-foreground font-medium">Grab from your media library or gallery</span>
                    <span className="inline-block mt-4 text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-3 py-1 rounded-full">JPG, PNG or GIF</span>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">02. Identification</label>
              <input
                required
                placeholder="Asset Title (e.g. Rolex Submariner 1990)"
                className="w-full rounded-[1.5rem] border bg-background p-6 outline-none focus:ring-4 focus:ring-primary/10 transition-all font-bold text-2xl placeholder:opacity-30"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <textarea
                required
                rows={5}
                placeholder="Detailed provenance and specifications..."
                className="w-full rounded-[1.5rem] border bg-background p-6 outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium text-lg resize-none placeholder:opacity-30"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Numbers */}
          <div className="space-y-4">
             <label className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">03. Financial Logic</label>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-muted-foreground group-focus-within:text-primary transition-colors">Rs.</div>
                  <input
                    required
                    type="number"
                    placeholder="Floor Price (Rs.)"
                    className="w-full rounded-[1.5rem] border bg-background p-6 pl-16 outline-none focus:ring-4 focus:ring-primary/10 transition-all font-black text-2xl"
                    value={startingPrice || ''}
                    onChange={(e) => setStartingPrice(Number(e.target.value))}
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black opacity-30">START</span>
                </div>

                <div className="relative group">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-muted-foreground group-focus-within:text-primary transition-colors">Rs.</div>
                  <input
                    required
                    type="number"
                    placeholder="Target Price (Rs.)"
                    className="w-full rounded-[1.5rem] border bg-background p-6 pl-16 outline-none focus:ring-4 focus:ring-primary/10 transition-all font-black text-2xl"
                    value={reservePrice || ''}
                    onChange={(e) => setReservePrice(Number(e.target.value))}
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black opacity-30">AUTO-SELL</span>
                </div>
              </div>
          </div>

          <div className="p-6 rounded-[2rem] bg-accent text-accent-foreground flex gap-6 items-center">
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
               <Info className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium leading-tight">
              Listing your item is free. We only take a 2% commission once your target price is reached.
            </p>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground text-center block">04. Timeline</label>
            <div className="flex gap-2 bg-muted p-1 rounded-full">
              {[1, 12, 24, 72, 168].map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setDurationInHours(h)}
                  className={`flex-1 py-4 rounded-full font-black text-sm transition-all ${durationInHours === h ? 'bg-white text-black shadow-lg scale-105' : 'text-muted-foreground hover:bg-white/50'}`}
                >
                  {h >= 24 ? `${h/24}d` : `${h}h`}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[2rem] bg-foreground text-background py-8 font-black text-2xl shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-4 group"
          >
            {loading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin" />
                Validating...
              </>
            ) : (
              <>
                PUBLISH LISTING
                <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

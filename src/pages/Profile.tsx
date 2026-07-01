import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Gavel, Settings, LogOut, Mail, Calendar, User, Package, History } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Auction } from '@/types';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const [myAuctions, setMyAuctions] = useState<Auction[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]); // Simplified for now

  useEffect(() => {
    if (!user) return;

    // Sub to my auctions
    const q = query(collection(db, 'auctions'), where('sellerId', '==', user.id));
    const unsub = onSnapshot(q, (snap) => {
      setMyAuctions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Auction[]);
    });

    return () => unsub();
  }, [user]);

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-xl text-muted-foreground">Please login to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex flex-col gap-8 max-w-6xl">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        <Avatar className="h-40 w-40 border-8 border-background shadow-2xl">
          <AvatarImage src={user.photoURL} />
          <AvatarFallback className="text-4xl">{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        
        <div className="flex-1 flex flex-col gap-4 text-center md:text-left pt-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h1 className="text-4xl font-black tracking-tight">{user.name}</h1>
              {user.role === 'admin' && (
                <Badge variant="default" className="bg-primary text-primary-foreground">
                  Official Seller
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-center md:justify-start gap-4 text-muted-foreground">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Mail className="h-4 w-4" />
                {user.email}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Calendar className="h-4 w-4" />
                Joined May 2024
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
            <Button variant="outline" className="rounded-full px-6">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
            <Button variant="ghost" className="rounded-full px-6 text-destructive hover:bg-destructive/10" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
          <Card className="bg-primary text-primary-foreground rounded-3xl border-none shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-black">{myAuctions.length}</div>
              <div className="text-xs uppercase font-bold tracking-widest opacity-80">Listed</div>
            </CardContent>
          </Card>
          <Card className="bg-accent text-accent-foreground rounded-3xl border-none shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-black">0</div>
              <div className="text-xs uppercase font-bold tracking-widest opacity-80">Wins</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="auctions" className="w-full">
        <TabsList className="inline-flex h-14 items-center justify-start rounded-full bg-muted p-1 sm:w-auto">
          <TabsTrigger value="auctions" className="rounded-full px-8 h-12 flex gap-2">
            <Package className="h-4 w-4" />
            My Auctions
          </TabsTrigger>
          <TabsTrigger value="bids" className="rounded-full px-8 h-12 flex gap-2">
            <Gavel className="h-4 w-4" />
            Active Bids
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-full px-8 h-12 flex gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="auctions" className="mt-10">
          {myAuctions.length === 0 ? (
            <div className="text-center py-24 rounded-3xl border-2 border-dashed">
              <Package className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
              <h3 className="text-lg font-bold">No active listings</h3>
              <p className="text-muted-foreground mt-1">Start selling your items to see them here.</p>
              <Link to="/create-auction" className="mt-6 inline-block text-primary font-bold hover:underline">
                Create your first auction →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myAuctions.map((auction) => (
                <Link to={`/auction/${auction.id}`} key={auction.id}>
                  <Card className="overflow-hidden rounded-3xl border-none shadow-md hover:shadow-xl transition-all group">
                    <div className="aspect-video relative overflow-hidden">
                      <img src={auction.imageUrl} alt={auction.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      <div className="absolute top-4 right-4 capitalize font-bold text-[10px] px-2 py-1 rounded-full bg-white/90 backdrop-blur shadow-sm">
                        {auction.status}
                      </div>
                    </div>
                    <CardHeader className="p-5">
                      <CardTitle className="text-lg leading-tight">{auction.title}</CardTitle>
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-muted-foreground">Highest Bid</div>
                        <div className="text-xl font-black text-primary">Rs. {auction.currentBid.toLocaleString()}</div>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bids" className="mt-10">
          <div className="text-center py-24 rounded-3xl border-2 border-dashed">
            <Gavel className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-lg font-bold">No active bids</h3>
            <p className="text-muted-foreground mt-1">Found something you like? Place a bid and it'll show up here.</p>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-10">
          <div className="text-center py-24 rounded-3xl border-2 border-dashed">
            <History className="h-12 w-12 mx-auto text-muted-foreground opacity-20 mb-4" />
            <h3 className="text-lg font-bold">No past activity</h3>
            <p className="text-muted-foreground mt-1">Your closed auctions and won items will appear here.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

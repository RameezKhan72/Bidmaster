import { Link } from 'react-router-dom';
import { Button, buttonVariants } from '@/components/ui/button';
import { Gavel, Search, PlusCircle, User, Menu, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { user, login, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2 font-bold text-2xl tracking-tight group">
            <div className="p-1.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
              <Gavel className="h-6 w-6" />
            </div>
            <span className="hidden sm:inline-block bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">BidMaster</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-semibold">
          <Link to="/" className="text-muted-foreground transition-colors hover:text-primary">Marketplace</Link>
          <Link to="/profile" className="text-muted-foreground transition-colors hover:text-primary">My Bids</Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              type="search"
              placeholder="Find items..."
              className="h-10 w-64 rounded-full border border-input bg-muted/50 pl-10 pr-4 text-sm transition-all focus:w-80 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>

          <Link to="/create-auction" className={cn(buttonVariants({ variant: "default", size: "sm" }), "hidden sm:flex gap-2 rounded-full px-5 shadow-lg shadow-primary/20")}>
            <PlusCircle className="h-4 w-4" />
            Start Auction
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full outline-none")}>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.photoURL} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{user.name}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <DropdownMenuItem className="p-0">
                  <Link to="/profile" className="flex w-full items-center px-1.5 py-1">Profile</Link>
                </DropdownMenuItem>
                {user.role === 'admin' && (
                  <DropdownMenuItem className="p-0">
                    <Link to="/dashboard" className="flex w-full items-center px-1.5 py-1">Admin Dashboard</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="text-destructive" onClick={logout}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" className="gap-2" onClick={login}>
              <LogIn className="h-4 w-4" />
              Login
            </Button>
          )}

          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </nav>
  );
}

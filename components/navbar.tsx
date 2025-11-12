"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Moon, Sun, Search as SearchIcon, Menu, Home, Compass, Heart, List, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Sparkles } from "./sparkles";
import { useAppDispatch, useSearchResults } from "@/lib/store/hooks";
import { searchAnimeThunk, setSearchQuery, setIsSearching, clearSearchResults } from "@/lib/store/slices/animeSlice";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQueryLocal] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { query: reduxSearchQuery, isSearching } = useSearchResults();

  useEffect(() => {
    setMounted(true);
  }, []);

    // Auto-search with debounce effect
  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Don't search if query is empty or too short
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      dispatch(setSearchQuery(''));
      dispatch(setIsSearching(false));
      return;
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        dispatch(setIsSearching(true));
        dispatch(setSearchQuery(searchQuery));
        await dispatch(searchAnimeThunk(searchQuery)).unwrap();
        // Navigate to browse page to show results instead of redirecting to home
        router.push('/browse');
      } catch (error) {
        toast.error("Failed to search anime");
      } finally {
        dispatch(setIsSearching(false));
      }
    }, 2500);

    // Cleanup function
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, dispatch, router]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    // Manual search trigger - clear timeout and search immediately
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (!searchQuery.trim()) return;

    try {
      dispatch(setIsSearching(true));
      dispatch(setSearchQuery(searchQuery));
      await dispatch(searchAnimeThunk(searchQuery)).unwrap();
      setIsOpen(false);
      // Navigate to browse page to show results
      router.push('/browse');
    } catch (error) {
      toast.error("Failed to search anime");
    } finally {
      dispatch(setIsSearching(false));
    }
  };

  const clearSearch = () => {
    setSearchQueryLocal('');
    dispatch(setSearchQuery(''));
    dispatch(setIsSearching(false));
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  };

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Discover", href: "/browse" },
    { icon: Heart, label: "My List", href: "#list" },
  ];

  if (!mounted) return null;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-4">
                  <div className="flex items-center justify-between mb-4">
                    <Sparkles>
                      <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                        AniStream
                      </span>
                    </Sparkles>
                    <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                                    <form onSubmit={handleSearch} className="mb-4">
                    <div className="relative">
                      <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Search anime..."
                        className="pl-10 pr-10 w-full"
                        value={searchQuery}
                        onChange={(e) => setSearchQueryLocal(e.target.value)}
                      />
                      {searchQuery && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8"
                          onClick={clearSearch}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </form>
                  {navItems.map((item) => (
                    <Button
                      key={item.label}
                      variant="ghost"
                      className="w-full justify-start gap-2"
                      onClick={() => {
                        setIsOpen(false);
                        if (item.href.startsWith('/')) {
                          router.push(item.href);
                        }
                      }}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <Sparkles>
              <Link href="/">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600 cursor-pointer"
                >
                  AniStream
                </motion.div>
              </Link>
            </Sparkles>
          </div>

          <div className="hidden lg:flex items-center space-x-12">
            {navItems.map((item) => (
              item.href.startsWith('/') ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </a>
              )
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="relative hidden lg:block">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search anime..."
                className="pl-10 w-[200px] focus:w-[300px] transition-all pr-8"
                value={searchQuery}
                onChange={(e) => setSearchQueryLocal(e.target.value)}
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                  onClick={clearSearch}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </form>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hover:scale-110 transition-transform"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
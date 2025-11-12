"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AnimeCarousel } from "@/components/anime-carousel";
import { AnimeGrid } from "@/components/anime-grid";
import { Recommendations } from "@/components/recommendations";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GENRE_IDS } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { Sparkles } from "@/components/sparkles";
import { useInView } from "react-intersection-observer";
import { 
  useAppDispatch, 
  useTopAnime, 
  useSeasonalAnime, 
  useSearchResults,
  useCategoryAnime
} from "@/lib/store/hooks";
import {
  fetchTopAnime,
  fetchSeasonalAnime,
  fetchAnimeByGenre
} from "@/lib/store/slices/animeSlice";

const categories = [
  { id: "action", name: "Action", genreId: GENRE_IDS.action },
  { id: "romance", name: "Romance", genreId: GENRE_IDS.romance },
  { id: "comedy", name: "Comedy", genreId: GENRE_IDS.comedy },
  { id: "drama", name: "Drama", genreId: GENRE_IDS.drama },
  { id: "fantasy", name: "Fantasy", genreId: GENRE_IDS.fantasy },
  { id: "horror", name: "Horror", genreId: GENRE_IDS.horror },
  { id: "mystery", name: "Mystery", genreId: GENRE_IDS.mystery },
  { id: "sci-fi", name: "Sci-Fi", genreId: GENRE_IDS['sci-fi'] },
];

export default function Home() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  
  // Redux selectors
  const { data: topAnime, loading: topLoading, error: topError } = useTopAnime();
  const { data: seasonalAnime, loading: seasonalLoading, error: seasonalError } = useSeasonalAnime();
  const { data: searchResults, isSearching, query: searchQuery } = useSearchResults();

  // Intersection observers for lazy loading
  const { ref: trendingRef, inView: trendingInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: seasonalRef, inView: seasonalInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Fetch initial data immediately
  useEffect(() => {
    dispatch(fetchTopAnime());
  }, [dispatch]);

  // Fetch seasonal anime when trending section is in view
  useEffect(() => {
    if (trendingInView && seasonalAnime.length === 0) {
      dispatch(fetchSeasonalAnime());
    }
  }, [dispatch, trendingInView, seasonalAnime.length]);

  // Show errors
  useEffect(() => {
    if (topError) {
      toast.error(topError);
    }
    if (seasonalError) {
      toast.error(seasonalError);
    }
  }, [topError, seasonalError]);

  const featuredAnime = topAnime[0];

  const handleWatchNow = () => {
    if (featuredAnime?.mal_id) {
      router.push(`/anime/${featuredAnime.mal_id}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      <AnimatePresence mode="wait">
        {(isSearching || (searchQuery && searchQuery.trim() && searchResults.length > 0)) ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pt-24 container mx-auto px-4"
          >
            <div className="flex items-center justify-between mb-8">
              <Sparkles>
                <h2 className="text-3xl font-bold">
                  {isSearching ? 'Searching...' : searchQuery ? `Search Results for "${searchQuery}" (${searchResults.length})` : 'Search Results'}
                </h2>
              </Sparkles>
            </div>
            {isSearching ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-300 rounded-lg aspect-[2/3] mb-2"></div>
                    <div className="bg-gray-300 h-4 rounded mb-1"></div>
                    <div className="bg-gray-300 h-3 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : (
              <AnimeGrid items={searchResults} loading={false} />
            )}
          </motion.div>
        ) : (
          <>
            <section className="relative h-[80vh] overflow-hidden">
              {!topLoading && featuredAnime ? (
                <motion.div
                  key="featured"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative w-full h-full"
                >
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10"
                  />
                  <motion.div
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0"
                    style={{
                      backgroundImage: `url(${featuredAnime.images.jpg.large_image_url})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                  <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
                    <motion.div
                      initial={{ x: -100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="max-w-2xl"
                    >
                      <Sparkles>
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">
                          {featuredAnime.title}
                        </h1>
                      </Sparkles>
                      <p className="text-lg mb-6 text-muted-foreground">
                        {featuredAnime.synopsis?.slice(0, 200)}...
                      </p>
                      <Button 
                        size="lg" 
                        className="group"
                        onClick={handleWatchNow}
                      >
                        <PlayCircle className="mr-2 h-5 w-5 transition-transform group-hover:scale-125" />
                        Watch Now
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>
              ) : null}
            </section>

            <div className="container mx-auto px-4 space-y-12 pb-12">
              <Recommendations items={topAnime} />

              <section ref={trendingRef}>
                <Sparkles>
                  <h2 className="text-3xl font-bold mb-8">Trending Now</h2>
                </Sparkles>
                <AnimeCarousel items={topAnime} loading={topLoading} />
              </section>

              <section ref={seasonalRef}>
                <Sparkles>
                  <h2 className="text-3xl font-bold mb-8">This Season</h2>
                </Sparkles>
                <AnimeCarousel items={seasonalAnime} loading={seasonalLoading} />
              </section>

              {categories.map((category) => {
                return <LazyCategory key={category.id} category={category} />;
              })}
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// Lazy loading category section component
function LazyCategory({ category }: { category: typeof categories[0] }) {
  const dispatch = useAppDispatch();
  const { data, loading } = useCategoryAnime(category.id);
  
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Fetch category data when section comes into view
  useEffect(() => {
    if (inView && data.length === 0 && !loading) {
      dispatch(fetchAnimeByGenre({ 
        category: category.id, 
        genreId: category.genreId 
      }));
    }
  }, [dispatch, inView, data.length, loading, category]);
  
  return (
    <section ref={ref}>
      <Sparkles>
        <h2 className="text-3xl font-bold mb-8">{category.name}</h2>
      </Sparkles>
      <AnimeCarousel items={data} loading={loading} />
    </section>
  );
}

// Category section component
function CategorySection({ category }: { category: typeof categories[0] }) {
  const { data, loading } = useCategoryAnime(category.id);
  
  return (
    <section>
      <Sparkles>
        <h2 className="text-3xl font-bold mb-8">{category.name}</h2>
      </Sparkles>
      <AnimeCarousel items={data} loading={loading} />
    </section>
  );
}
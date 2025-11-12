"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, Grid3X3, List, Shuffle, TrendingUp, Calendar, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimeGrid } from "@/components/anime-grid";
import { AnimeCarousel } from "@/components/anime-carousel";
import { Sparkles } from "@/components/sparkles";
import { useAppDispatch, useTopAnime, useSeasonalAnime, useSearchResults } from "@/lib/store/hooks";
import { searchAnimeThunk, fetchAnimeByGenre } from "@/lib/store/slices/animeSlice";
import { GENRE_IDS, AnimeData } from "@/lib/api";
import { toast } from "sonner";

const genres = [
  { id: GENRE_IDS.action, name: "Action", color: "bg-red-500" },
  { id: GENRE_IDS.adventure, name: "Adventure", color: "bg-orange-500" },
  { id: GENRE_IDS.comedy, name: "Comedy", color: "bg-yellow-500" },
  { id: GENRE_IDS.drama, name: "Drama", color: "bg-purple-500" },
  { id: GENRE_IDS.fantasy, name: "Fantasy", color: "bg-pink-500" },
  { id: GENRE_IDS.horror, name: "Horror", color: "bg-gray-800" },
  { id: GENRE_IDS.mystery, name: "Mystery", color: "bg-indigo-500" },
  { id: GENRE_IDS.romance, name: "Romance", color: "bg-rose-500" },
  { id: GENRE_IDS["sci-fi"], name: "Sci-Fi", color: "bg-blue-500" },
  { id: GENRE_IDS.thriller, name: "Thriller", color: "bg-red-700" },
  { id: GENRE_IDS.supernatural, name: "Supernatural", color: "bg-violet-600" },
  { id: GENRE_IDS.slice_of_life, name: "Slice of Life", color: "bg-green-500" },
];

const sortOptions = [
  { value: "popularity", label: "Popularity", icon: Users },
  { value: "score", label: "Rating", icon: Star },
  { value: "start_date", label: "Release Date", icon: Calendar },
  { value: "title", label: "Title", icon: List },
];

const viewModes = [
  { value: "grid", label: "Grid", icon: Grid3X3 },
  { value: "list", label: "List", icon: List },
  { value: "carousel", label: "Carousel", icon: TrendingUp },
];

export default function BrowsePage() {
  const dispatch = useAppDispatch();
  const { data: topAnime } = useTopAnime();
  const { data: seasonalAnime } = useSeasonalAnime();
  const { data: searchResults, query: searchQuery, isSearching } = useSearchResults();
  
  // Search and filter state (remove local searchQuery since we use Redux)
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [minScore, setMinScore] = useState([0]);
  const [sortBy, setSortBy] = useState("popularity");
  const [viewMode, setViewMode] = useState("grid");
  const [activeTab, setActiveTab] = useState("discover");
  
  // Results state (remove searchResults since we use Redux)
  const [genreResults, setGenreResults] = useState<AnimeData[]>([]);
  const [loading, setLoading] = useState(false);
  const [randomPick, setRandomPick] = useState<AnimeData | null>(null);

  // Note: Search is handled by navbar and Redux, no need for local search
  // Remove the debounced search useEffect since we use Redux

  // Genre-based filtering
  useEffect(() => {
    if (selectedGenres.length === 0) {
      setGenreResults([]);
      return;
    }

    const fetchGenreData = async () => {
      try {
        setLoading(true);
        const promises = selectedGenres.map(genreId =>
          dispatch(fetchAnimeByGenre({ category: `genre-${genreId}`, genreId })).unwrap()
        );
        
        const results = await Promise.all(promises);
        const combinedResults = results.flatMap(r => r.data);
        
        // Remove duplicates and filter by score
        const uniqueResults = combinedResults.filter((anime, index, self) =>
          index === self.findIndex(a => a.mal_id === anime.mal_id) &&
          (anime.score || 0) >= minScore[0]
        );
        
        setGenreResults(uniqueResults);
      } catch (error) {
        toast.error("Failed to fetch genre data");
      } finally {
        setLoading(false);
      }
    };

    fetchGenreData();
  }, [selectedGenres, minScore, dispatch]);

  // Random anime picker
  const handleRandomPick = () => {
    const allAnime = [...topAnime, ...seasonalAnime];
    if (allAnime.length > 0) {
      const randomIndex = Math.floor(Math.random() * allAnime.length);
      setRandomPick(allAnime[randomIndex]);
    }
  };

  // Toggle genre selection
  const toggleGenre = (genreId: number) => {
    setSelectedGenres(prev =>
      prev.includes(genreId)
        ? prev.filter(id => id !== genreId)
        : [...prev, genreId]
    );
  };

  // Get current results based on active view
  const currentResults = useMemo(() => {
    let results: AnimeData[] = [];
    
    if (searchQuery.trim()) {
      results = searchResults;
    } else if (selectedGenres.length > 0) {
      results = genreResults;
    } else {
      results = [...topAnime, ...seasonalAnime];
    }

    // Apply score filter
    results = results.filter(anime => (anime.score || 0) >= minScore[0]);

    // Apply sorting
    return results.sort((a, b) => {
      switch (sortBy) {
        case "score":
          return (b.score || 0) - (a.score || 0);
        case "start_date":
          return new Date(b.aired?.from || "").getTime() - new Date(a.aired?.from || "").getTime();
        case "title":
          return a.title.localeCompare(b.title);
        default: // popularity
          return (a.popularity || Infinity) - (b.popularity || Infinity);
      }
    });
  }, [searchResults, genreResults, topAnime, seasonalAnime, searchQuery, selectedGenres, minScore, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-secondary/20 pt-24">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Sparkles>
            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent mb-4">
              Discover Anime
            </h1>
          </Sparkles>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Explore thousands of anime with our interactive search and discovery tools
          </p>
        </motion.div>

        {/* Interactive Search Bar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative max-w-4xl mx-auto mb-8"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search handled by navbar - try searching from the top navigation"
              value={searchQuery}
              readOnly
              className="pl-12 pr-16 py-6 text-lg rounded-2xl bg-card/50 backdrop-blur-sm border-2 focus:border-primary transition-all duration-300 cursor-not-allowed"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRandomPick}
                className="rounded-full hover:scale-110 transition-transform"
              >
                <Shuffle className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          {(isSearching || loading) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute top-full left-0 right-0 mt-2 bg-card rounded-lg p-4 border shadow-lg"
            >
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="text-sm text-muted-foreground">
                  {isSearching ? "Searching..." : "Loading..."}
                </span>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Random Pick Modal */}
        <AnimatePresence>
          {randomPick && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => setRandomPick(null)}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-card rounded-2xl p-6 max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <Sparkles>
                    <h3 className="text-2xl font-bold mb-4">Random Pick!</h3>
                  </Sparkles>
                  <div className="relative w-48 h-72 mx-auto mb-4 rounded-lg overflow-hidden">
                    <img
                      src={randomPick.images.jpg.large_image_url}
                      alt={randomPick.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="text-xl font-semibold mb-2">{randomPick.title}</h4>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span>{randomPick.score || "N/A"}</span>
                    </div>
                    <Badge variant="secondary">{randomPick.type}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        window.location.href = `/anime/${randomPick.mal_id}`;
                      }}
                      className="flex-1"
                    >
                      Watch Now
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setRandomPick(null)}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
            <TabsTrigger value="discover">Discover</TabsTrigger>
            <TabsTrigger value="filter">Filter</TabsTrigger>
            <TabsTrigger value="trending">Trending</TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="mt-8">
            {/* Genre Bubbles */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h3 className="text-xl font-semibold mb-4">Explore by Genre</h3>
              <div className="flex flex-wrap gap-3">
                {genres.map((genre) => (
                  <motion.div
                    key={genre.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant={selectedGenres.includes(genre.id) ? "default" : "outline"}
                      onClick={() => toggleGenre(genre.id)}
                      className={`rounded-full transition-all duration-300 ${
                        selectedGenres.includes(genre.id) ? genre.color + " text-white" : ""
                      }`}
                    >
                      {genre.name}
                      {selectedGenres.includes(genre.id) && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="ml-2 w-2 h-2 bg-white rounded-full"
                        />
                      )}
                    </Button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="filter" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Score Filter */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Minimum Score</h3>
                <div className="space-y-4">
                  <Slider
                    value={minScore}
                    onValueChange={setMinScore}
                    max={10}
                    min={0}
                    step={0.5}
                    className="w-full"
                  />
                  <div className="text-center">
                    <Badge variant="outline">{minScore[0]}+ Stars</Badge>
                  </div>
                </div>
              </Card>

              {/* Sort Options */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Sort by</h3>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <option.icon className="h-4 w-4" />
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Card>

              {/* View Mode */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">View Mode</h3>
                <div className="flex gap-2">
                  {viewModes.map((mode) => (
                    <Button
                      key={mode.value}
                      variant={viewMode === mode.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setViewMode(mode.value)}
                    >
                      <mode.icon className="h-4 w-4" />
                    </Button>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trending" className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Top Rated</h3>
                <AnimeCarousel items={topAnime.slice(0, 10)} loading={false} />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-4">This Season</h3>
                <AnimeCarousel items={seasonalAnime.slice(0, 10)} loading={false} />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          {currentResults.length > 0 && (
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {searchQuery.trim() ? `Search Results for "${searchQuery}"` : selectedGenres.length > 0 ? "Filtered Results" : "Popular Anime"}
                <Badge variant="secondary" className="ml-2">
                  {currentResults.length} found
                </Badge>
              </h3>
            </div>
          )}

          {/* Results Display */}
          {viewMode === "grid" && (
            <AnimeGrid items={currentResults} loading={loading} />
          )}
          
          {viewMode === "carousel" && (
            <AnimeCarousel items={currentResults} loading={loading} />
          )}

          {viewMode === "list" && (
            <div className="space-y-4">
              {currentResults.map((anime) => (
                <motion.div
                  key={anime.mal_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.02 }}
                  className="flex gap-4 p-4 bg-card rounded-lg cursor-pointer"
                  onClick={() => window.location.href = `/anime/${anime.mal_id}`}
                >
                  <img
                    src={anime.images.jpg.image_url}
                    alt={anime.title}
                    className="w-16 h-24 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold line-clamp-1">{anime.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {anime.synopsis}
                    </p>
                    <div className="flex items-center gap-4">
                      {anime.score && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm">{anime.score}</span>
                        </div>
                      )}
                      <Badge variant="outline">{anime.type}</Badge>
                      {anime.episodes && (
                        <span className="text-sm text-muted-foreground">{anime.episodes} eps</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!isSearching && !loading && currentResults.length === 0 && (searchQuery.trim() || selectedGenres.length > 0) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground">Try adjusting your search terms or filters</p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Filter, 
  X, 
  Dice1, 
  Star, 
  Calendar,
  Play,
  Grid,
  List,
  TrendingUp,
  Award,
  Heart,
  Zap,
  Sparkles as SparklesIcon,
  Sword,
  Shield,
  Laugh,
  Theater,
  Wand2,
  Ghost,
  Search,
  Rocket,
  Crown,
  Gem,
  ThumbsUp,
  Meh,
  Tv,
  Film,
  Disc,
  Stars
} from "lucide-react";
import { AnimeGrid } from "@/components/anime-grid";
import { Sparkles } from "@/components/sparkles";
import { toast } from "sonner";
import { 
  useAppDispatch, 
  useSearchResults,
  useTopAnime 
} from "@/lib/store/hooks";
import {
  searchAnimeThunk,
  fetchTopAnime,
  fetchAnimeByGenre
} from "@/lib/store/slices/animeSlice";
import { GENRE_IDS, AnimeData } from "@/lib/api";

// Enhanced genre mapping with professional icons and colors
const genreCategories = [
  {
    id: GENRE_IDS.action,
    name: "Action",
    icon: Sword,
    color: "bg-gradient-to-br from-red-500 via-red-600 to-orange-600",
    iconColor: "text-white",
    description: "Intense battles and thrilling sequences"
  },
  {
    id: GENRE_IDS.romance,
    name: "Romance",
    icon: Heart,
    color: "bg-gradient-to-br from-pink-500 via-rose-500 to-pink-600",
    iconColor: "text-white",
    description: "Love stories and relationships"
  },
  {
    id: GENRE_IDS.comedy,
    name: "Comedy",
    icon: Laugh,
    color: "bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500",
    iconColor: "text-white",
    description: "Funny and lighthearted moments"
  },
  {
    id: GENRE_IDS.drama,
    name: "Drama",
    icon: Theater,
    color: "bg-gradient-to-br from-purple-500 via-indigo-500 to-purple-600",
    iconColor: "text-white",
    description: "Deep emotional storytelling"
  },
  {
    id: GENRE_IDS.fantasy,
    name: "Fantasy",
    icon: Wand2,
    color: "bg-gradient-to-br from-emerald-500 via-teal-500 to-green-600",
    iconColor: "text-white",
    description: "Magical worlds and creatures"
  },
  {
    id: GENRE_IDS.horror,
    name: "Horror",
    icon: Ghost,
    color: "bg-gradient-to-br from-gray-800 via-gray-900 to-black",
    iconColor: "text-gray-300",
    description: "Scary and suspenseful content"
  },
  {
    id: GENRE_IDS.mystery,
    name: "Mystery",
    icon: Search,
    color: "bg-gradient-to-br from-blue-600 via-cyan-600 to-blue-700",
    iconColor: "text-white",
    description: "Puzzles and investigations"
  },
  {
    id: GENRE_IDS['sci-fi'],
    name: "Sci-Fi",
    icon: Rocket,
    color: "bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600",
    iconColor: "text-white",
    description: "Futuristic and technological themes"
  }
];

// Rating categories
const ratingCategories = [
  { value: "all", label: "All Ratings", icon: Stars, min: 0, max: 10 },
  { value: "masterpiece", label: "Masterpiece", icon: Crown, min: 9.0, max: 10 },
  { value: "excellent", label: "Excellent", icon: Gem, min: 8.0, max: 8.9 },
  { value: "great", label: "Great", icon: Star, min: 7.0, max: 7.9 },
  { value: "good", label: "Good", icon: ThumbsUp, min: 6.0, max: 6.9 },
  { value: "average", label: "Average", icon: Meh, min: 5.0, max: 5.9 }
];

// Status/Type categories
const statusCategories = [
  { value: "all", label: "All Types", icon: "📺" },
  { value: "tv", label: "TV Series", icon: "📺" },
  { value: "movie", label: "Movies", icon: "🎬" },
  { value: "ova", label: "OVA", icon: "💿" },
  { value: "special", label: "Specials", icon: "✨" }
];

// Year ranges
const yearRanges = [
  { value: "all", label: "All Years", years: [1960, 2024] },
  { value: "2020s", label: "2020s", years: [2020, 2024] },
  { value: "2010s", label: "2010s", years: [2010, 2019] },
  { value: "2000s", label: "2000s", years: [2000, 2009] },
  { value: "90s", label: "90s Classics", years: [1990, 1999] },
  { value: "retro", label: "Retro", years: [1960, 1989] }
];

export default function BrowsePage() {
  const dispatch = useAppDispatch();
  const { data: searchResults } = useSearchResults();
  const { data: topAnime } = useTopAnime();
  
  // Filter states
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState("popularity");
  const [currentData, setCurrentData] = useState<AnimeData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load initial data
  useEffect(() => {
    if (topAnime.length === 0) {
      dispatch(fetchTopAnime());
    } else {
      setCurrentData(topAnime);
    }
  }, [dispatch, topAnime]);

  // Handle genre selection
  const handleGenreSelect = async (genreId: number) => {
    setIsLoading(true);
    setSelectedGenre(genreId);
    
    try {
      const result = await dispatch(fetchAnimeByGenre({ 
        category: `genre-${genreId}`, 
        genreId 
      }));
      
      if (result.payload && Array.isArray(result.payload)) {
        setCurrentData(result.payload);
      }
      
      toast.success(`Loading ${genreCategories.find(g => g.id === genreId)?.name} anime!`);
    } catch (error) {
      toast.error("Failed to load genre data");
    } finally {
      setIsLoading(false);
    }
  };

  // Get random anime
  const getRandomAnime = () => {
    if (currentData.length > 0) {
      const random = currentData[Math.floor(Math.random() * currentData.length)];
      if (random.mal_id) {
        window.open(`/anime/${random.mal_id}`, '_blank');
        toast.success(`Opening random anime: ${random.title}`);
      }
    } else {
      toast.error("No anime available for random selection");
    }
  };

  // Filter and sort data
  const getFilteredAndSortedData = () => {
    let filtered = [...currentData];

    // Filter by rating
    if (selectedRating !== "all") {
      const ratingCategory = ratingCategories.find(r => r.value === selectedRating);
      if (ratingCategory) {
        filtered = filtered.filter(anime => 
          anime.score >= ratingCategory.min && anime.score <= ratingCategory.max
        );
      }
    }

    // Filter by year
    if (selectedYear !== "all") {
      const yearRange = yearRanges.find(y => y.value === selectedYear);
      if (yearRange) {
        filtered = filtered.filter(anime => 
          anime.year && anime.year >= yearRange.years[0] && anime.year <= yearRange.years[1]
        );
      }
    }

    // Sort data
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "score":
          return (b.score || 0) - (a.score || 0);
        case "year":
          return (b.year || 0) - (a.year || 0);
        case "title":
          return a.title.localeCompare(b.title);
        case "episodes":
          return (b.episodes || 0) - (a.episodes || 0);
        default:
          return (b.scored_by || 0) - (a.scored_by || 0); // popularity
      }
    });

    return filtered;
  };

  const displayData = getFilteredAndSortedData();

  // Reset filters
  const resetFilters = () => {
    setSelectedGenre(null);
    setSelectedRating("all");
    setSelectedStatus("all");
    setSelectedYear("all");
    setSortBy("popularity");
    setCurrentData(topAnime);
    toast.success("Filters reset!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background/50 to-secondary pt-24">
      <div className="container mx-auto px-4">
        {/* Hero Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8 text-center"
        >
          <Sparkles>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
              Discover Amazing Anime
            </h1>
          </Sparkles>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Explore anime by genres, ratings, and years. Find your next favorite series with intelligent filtering!
          </p>
        </motion.div>

        {/* Genre Selection Cards */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <SparklesIcon className="h-6 w-6 text-purple-500" />
              Browse by Genre
            </h2>
            <Button
              onClick={getRandomAnime}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Dice1 className="h-4 w-4 mr-2" />
              Random Anime
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {genreCategories.map((genre) => (
              <motion.div
                key={genre.id}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer"
                onClick={() => handleGenreSelect(genre.id)}
              >
                <Card className={`group p-6 h-full transition-all duration-500 hover:shadow-2xl border-2 cursor-pointer transform hover:scale-[1.02] ${
                  selectedGenre === genre.id 
                    ? 'border-purple-500 shadow-purple-500/25 ring-2 ring-purple-200' 
                    : 'border-gray-200 dark:border-gray-800 hover:border-purple-300 hover:shadow-purple-100/50'
                }`}>
                  <div className={`w-full h-32 rounded-xl ${genre.color} flex items-center justify-center mb-6 shadow-lg relative overflow-hidden group-hover:shadow-xl transition-all duration-300`}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <genre.icon className={`w-14 h-14 ${genre.iconColor} relative z-10 transition-all duration-300 group-hover:scale-110`} strokeWidth={1.5} />
                  </div>
                  <div className="text-center">
                    <h3 className="font-bold text-xl mb-3 group-hover:text-purple-600 transition-colors duration-300">{genre.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{genre.description}</p>
                    {selectedGenre === genre.id && (
                      <div className="mt-4">
                        <Badge className="bg-purple-500 text-white">Selected</Badge>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Advanced Filters */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Advanced Filters
              </h3>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={resetFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Rating Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  Rating Category
                </label>
                <Select value={selectedRating} onValueChange={setSelectedRating}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ratingCategories.map((rating) => (
                      <SelectItem key={rating.value} value={rating.value}>
                        <div className="flex items-center gap-2">
                          <rating.icon className="h-4 w-4" />
                          <span>{rating.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Year Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-500" />
                  Release Period
                </label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearRanges.map((year) => (
                      <SelectItem key={year.value} value={year.value}>
                        {year.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  Sort By
                </label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">📊 Popularity</SelectItem>
                    <SelectItem value="score">⭐ Rating</SelectItem>
                    <SelectItem value="year">📅 Year</SelectItem>
                    <SelectItem value="title">🔤 Title</SelectItem>
                    <SelectItem value="episodes">📺 Episodes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Active Filters Display */}
        {(selectedGenre || selectedRating !== "all" || selectedYear !== "all") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6"
          >
            <div className="flex flex-wrap gap-2">
              <span className="text-sm font-medium">Active filters:</span>
              {selectedGenre && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {(() => {
                    const genre = genreCategories.find(g => g.id === selectedGenre);
                    const IconComponent = genre?.icon;
                    return IconComponent ? <IconComponent className="h-3 w-3" /> : null;
                  })()}
                  {genreCategories.find(g => g.id === selectedGenre)?.name}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setSelectedGenre(null)}
                  />
                </Badge>
              )}
              {selectedRating !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {(() => {
                    const rating = ratingCategories.find(r => r.value === selectedRating);
                    const IconComponent = rating?.icon;
                    return IconComponent ? <IconComponent className="h-3 w-3" /> : null;
                  })()}
                  {ratingCategories.find(r => r.value === selectedRating)?.label}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setSelectedRating("all")}
                  />
                </Badge>
              )}
              {selectedYear !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  📅 {yearRanges.find(y => y.value === selectedYear)?.label}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setSelectedYear("all")}
                  />
                </Badge>
              )}
            </div>
          </motion.div>
        )}

        {/* Results */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">
              {selectedGenre 
                ? `${genreCategories.find(g => g.id === selectedGenre)?.name} Anime` 
                : 'Discover Anime'
              }
            </h2>
            <p className="text-muted-foreground">
              {isLoading ? 'Loading amazing anime...' : `${displayData.length} anime found`}
            </p>
          </div>

          <AnimeGrid items={displayData} loading={isLoading} />

          {displayData.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">😢</div>
              <h3 className="text-xl font-bold mb-2">No anime found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your filters or selecting a different genre
              </p>
              <Button onClick={resetFilters}>
                Reset Filters
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
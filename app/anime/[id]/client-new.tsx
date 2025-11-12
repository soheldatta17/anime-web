"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Plus, ThumbsUp, ChevronDown, X, Star, ArrowLeft } from "lucide-react";
import type { AnimeData } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppDispatch, useAnimeDetails } from "@/lib/store/hooks";
import { 
  fetchAnimeDetails, 
  fetchAnimeCharacters, 
  fetchAnimeRecommendations 
} from "@/lib/store/slices/animeSlice";

interface AnimeDetailProps {
  animeId: string;
}

export function AnimeDetail({ animeId }: AnimeDetailProps) {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isInMyList, setIsInMyList] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  const id = parseInt(animeId);
  const { 
    data: anime, 
    characters, 
    recommendations,
    loading,
    error
  } = useAnimeDetails(id);

  useEffect(() => {
    if (isNaN(id)) return;
    
    // Fetch anime details and related data
    dispatch(fetchAnimeDetails(id));
    dispatch(fetchAnimeCharacters(id));
    dispatch(fetchAnimeRecommendations(id));
  }, [dispatch, id]);

  const handleBack = () => {
    router.back();
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  if (loading.details) {
    return (
      <div className="min-h-screen bg-black">
        <div className="relative h-[70vh]">
          <Skeleton className="absolute inset-0 bg-gray-800" />
        </div>
        <div className="px-4 md:px-8 lg:px-16 -mt-32 relative z-10">
          <div className="space-y-8">
            <Skeleton className="h-12 w-96 bg-gray-700" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-32 bg-gray-700" />
                <Skeleton className="h-20 bg-gray-700" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-48 bg-gray-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error.details || !anime || isNaN(id)) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Anime Not Found</h1>
          <p className="text-gray-400 mb-6">{error.details || "The requested anime could not be found."}</p>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="relative h-[70vh] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src={anime.images.jpg.large_image_url}
            alt={anime.title}
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black to-transparent" />
        </div>

        {/* Back Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-6 left-6 z-20 bg-black/50 hover:bg-black/70 text-white"
          onClick={handleBack}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-16">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Title */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 leading-tight">
                {anime.title}
              </h1>

              {/* Metadata */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                {anime.score && (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-medium">{anime.score}</span>
                  </div>
                )}
                
                {anime.aired?.string && (
                  <span className="text-sm text-gray-300">{anime.aired.string.split(',')[1]?.trim()}</span>
                )}
                
                {anime.rating && (
                  <Badge variant="outline" className="border-gray-400 text-gray-300 text-xs">
                    {anime.rating.split(' ')[0]}
                  </Badge>
                )}
                
                {anime.episodes && (
                  <span className="text-sm text-gray-300">{anime.episodes} Episodes</span>
                )}
                
                {anime.duration && (
                  <span className="text-sm text-gray-300">{anime.duration}</span>
                )}
              </div>

              {/* Synopsis */}
              <div className="mb-8 max-w-xl">
                <p className={`text-lg md:text-xl text-gray-200 leading-relaxed ${!showFullDescription ? 'line-clamp-3' : ''}`}>
                  {anime.synopsis || "No synopsis available for this anime."}
                </p>
                {anime.synopsis && anime.synopsis.length > 200 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="text-white hover:text-gray-300 p-0 h-auto mt-2 text-base"
                  >
                    {showFullDescription ? 'Show less' : 'Show more'}
                    <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${showFullDescription ? 'rotate-180' : ''}`} />
                  </Button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  onClick={handlePlay}
                  className="bg-white text-black hover:bg-gray-200 font-semibold px-8"
                >
                  <Play className="mr-2 h-5 w-5 fill-current" />
                  Play
                </Button>
                
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => setIsInMyList(!isInMyList)}
                  className="bg-gray-600 hover:bg-gray-500 text-white font-semibold px-8"
                >
                  <Plus className="mr-2 h-5 w-5" />
                  {isInMyList ? 'Remove from List' : 'My List'}
                </Button>

                <Button
                  size="icon"
                  variant="secondary"
                  onClick={() => setHasLiked(!hasLiked)}
                  className="bg-gray-600 hover:bg-gray-500 text-white"
                >
                  <ThumbsUp className={`h-5 w-5 ${hasLiked ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="px-4 md:px-8 lg:px-16 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Cast */}
            {characters.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-xl font-semibold mb-4">Cast</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {characters.slice(0, 8).map((character, index) => (
                    <div key={index} className="text-center">
                      <div className="w-full aspect-square mb-2 bg-gray-800 rounded overflow-hidden">
                        {character.character?.images?.jpg?.image_url && (
                          <Image
                            src={character.character.images.jpg.image_url}
                            alt={character.character.name || 'Character'}
                            width={150}
                            height={150}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <p className="text-sm font-medium text-white line-clamp-1">
                        {character.character?.name}
                      </p>
                      <p className="text-xs text-gray-400 line-clamp-1">
                        {character.role}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-6"
            >
              {/* Details Card */}
              <Card className="bg-gray-900 border-gray-700 p-6">
                <h3 className="text-lg font-semibold mb-4 text-white">Details</h3>
                <div className="space-y-3 text-sm">
                  {anime.studios && anime.studios.length > 0 && (
                    <div>
                      <span className="text-gray-400">Studio: </span>
                      <span className="text-white">{anime.studios[0].name}</span>
                    </div>
                  )}
                  
                  {anime.genres && anime.genres.length > 0 && (
                    <div>
                      <span className="text-gray-400">Genres: </span>
                      <span className="text-white">{anime.genres.map(g => g.name).join(', ')}</span>
                    </div>
                  )}
                  
                  {anime.source && (
                    <div>
                      <span className="text-gray-400">Source: </span>
                      <span className="text-white">{anime.source}</span>
                    </div>
                  )}
                  
                  {anime.status && (
                    <div>
                      <span className="text-gray-400">Status: </span>
                      <span className="text-white">{anime.status}</span>
                    </div>
                  )}

                  {anime.rank && (
                    <div>
                      <span className="text-gray-400">Rank: </span>
                      <span className="text-white">#{anime.rank}</span>
                    </div>
                  )}

                  {anime.members && (
                    <div>
                      <span className="text-gray-400">Members: </span>
                      <span className="text-white">{anime.members.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Statistics */}
              {(anime.score || anime.rank || anime.popularity) && (
                <Card className="bg-gray-900 border-gray-700 p-6">
                  <h3 className="text-lg font-semibold mb-4 text-white">Statistics</h3>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    {anime.score && (
                      <div>
                        <div className="text-2xl font-bold text-yellow-400">{anime.score}</div>
                        <div className="text-xs text-gray-400">Score</div>
                      </div>
                    )}
                    
                    {anime.rank && (
                      <div>
                        <div className="text-2xl font-bold text-green-400">#{anime.rank}</div>
                        <div className="text-xs text-gray-400">Rank</div>
                      </div>
                    )}
                    
                    {anime.popularity && (
                      <div>
                        <div className="text-2xl font-bold text-blue-400">#{anime.popularity}</div>
                        <div className="text-xs text-gray-400">Popularity</div>
                      </div>
                    )}
                    
                    {anime.favorites && (
                      <div>
                        <div className="text-2xl font-bold text-red-400">{anime.favorites.toLocaleString()}</div>
                        <div className="text-xs text-gray-400">Favorites</div>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </motion.div>
          </div>
        </div>

        {/* Recommendations Section */}
        {recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-12"
          >
            <h2 className="text-2xl font-semibold mb-6">More Like This</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recommendations.slice(0, 6).map((rec) => (
                <motion.div
                  key={rec.mal_id}
                  whileHover={{ scale: 1.05 }}
                  className="cursor-pointer"
                  onClick={() => router.push(`/anime/${rec.mal_id}`)}
                >
                  <div className="relative aspect-[2/3] bg-gray-800 rounded overflow-hidden group">
                    <Image
                      src={rec.images.jpg.large_image_url}
                      alt={rec.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 p-3">
                        <h4 className="text-sm font-medium line-clamp-2 mb-1">{rec.title}</h4>
                        {rec.score && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                            <span className="text-xs">{rec.score}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black"
          >
            <div className="relative w-full h-full">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsPlaying(false)}
                className="absolute top-6 right-6 z-10 bg-black/50 hover:bg-black/70 text-white"
              >
                <X className="h-6 w-6" />
              </Button>
              
              {/* Video Content */}
              <div className="w-full h-full flex items-center justify-center">
                {anime.trailer?.embed_url ? (
                  <iframe
                    src={anime.trailer.embed_url}
                    className="w-full h-full max-w-6xl max-h-[80vh] aspect-video"
                    allowFullScreen
                    frameBorder="0"
                  />
                ) : (
                  <div className="text-center">
                    <div className="text-6xl mb-4">🎬</div>
                    <h3 className="text-2xl mb-2">No Trailer Available</h3>
                    <p className="text-gray-400">Sorry, no video content is available for this anime.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
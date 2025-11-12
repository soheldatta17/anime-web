"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Plus, ThumbsUp, ChevronDown, X, Star, ArrowLeft, User, Pause, Volume2, VolumeX, Maximize, SkipForward, SkipBack } from "lucide-react";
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
    const [activeTab, setActiveTab] = useState<'overview' | 'cast'>('overview');

    // Video player controls
    const [videoPlaying, setVideoPlaying] = useState(false);
    const [videoMuted, setVideoMuted] = useState(false);
    const [videoProgress, setVideoProgress] = useState(0);
    const [videoDuration, setVideoDuration] = useState(100);
    const [currentTime, setCurrentTime] = useState(0);
    const [showControls, setShowControls] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    const progressBarRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<any>(null);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

        dispatch(fetchAnimeDetails(id));
        dispatch(fetchAnimeCharacters(id));
        dispatch(fetchAnimeRecommendations(id));
    }, [dispatch, id]);

    // Extract YouTube video ID
    const getYouTubeVideoId = (url: string) => {
        const match = url.match(/embed\/([^?]+)/);
        return match ? match[1] : null;
    };

    const videoId = anime?.trailer?.embed_url ? getYouTubeVideoId(anime.trailer.embed_url) : null;

    // Initialize YouTube Player API
    useEffect(() => {
        if (!isPlaying || !videoId) return;

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

        (window as any).onYouTubeIframeAPIReady = () => {
            playerRef.current = new (window as any).YT.Player('youtube-player', {
                videoId: videoId,
                playerVars: {
                    autoplay: 1,
                    controls: 0,
                    modestbranding: 1,
                    rel: 0,
                    showinfo: 0,
                    fs: 0,
                    iv_load_policy: 3,
                },
                events: {
                    onReady: (event: any) => {
                        setVideoDuration(event.target.getDuration());
                        event.target.playVideo();
                    },
                    onStateChange: (event: any) => {
                        if (event.data === (window as any).YT.PlayerState.PLAYING) {
                            setVideoPlaying(true);
                            startProgressTracking();
                        } else if (event.data === (window as any).YT.PlayerState.PAUSED) {
                            setVideoPlaying(false);
                        }
                    },
                },
            });
        };

        return () => {
            if (playerRef.current) {
                playerRef.current.destroy();
            }
        };
    }, [isPlaying, videoId]);

    const startProgressTracking = () => {
        const interval = setInterval(() => {
            if (playerRef.current && !isDragging) {
                const current = playerRef.current.getCurrentTime();
                const duration = playerRef.current.getDuration();
                setCurrentTime(current);
                setVideoProgress((current / duration) * 100);
            }
        }, 100);

        return () => clearInterval(interval);
    };

    const handleBack = () => {
        router.back();
    };

    const handlePlay = () => {
        setIsPlaying(true);
        setVideoPlaying(true);
    };

    const handleCloseVideo = () => {
        if (playerRef.current) {
            playerRef.current.stopVideo();
        }
        setIsPlaying(false);
        setVideoPlaying(false);
        setVideoProgress(0);
        setCurrentTime(0);
    };

    const togglePlayPause = () => {
        if (playerRef.current) {
            const state = playerRef.current.getPlayerState();
            if (state === (window as any).YT.PlayerState.PLAYING) {
                playerRef.current.pauseVideo();
                setVideoPlaying(false);
            } else {
                playerRef.current.playVideo();
                setVideoPlaying(true);
            }
        }
    };

    const toggleMute = () => {
        if (playerRef.current) {
            if (videoMuted) {
                playerRef.current.unMute();
            } else {
                playerRef.current.mute();
            }
            setVideoMuted(!videoMuted);
        }
    };

    const skipForward = () => {
        if (playerRef.current) {
            const currentTime = playerRef.current.getCurrentTime();
            playerRef.current.seekTo(currentTime + 10, true);
        }
    };

    const skipBackward = () => {
        if (playerRef.current) {
            const currentTime = playerRef.current.getCurrentTime();
            playerRef.current.seekTo(Math.max(0, currentTime - 10), true);
        }
    };

    const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (progressBarRef.current && playerRef.current) {
            const rect = progressBarRef.current.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            const newTime = pos * videoDuration;
            playerRef.current.seekTo(newTime, true);
            setCurrentTime(newTime);
            setVideoProgress(pos * 100);
        }
    };

    const handleProgressBarDrag = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isDragging && progressBarRef.current && playerRef.current) {
            const rect = progressBarRef.current.getBoundingClientRect();
            const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const newTime = pos * videoDuration;
            setCurrentTime(newTime);
            setVideoProgress(pos * 100);
        }
    };

    const handleMouseDown = () => {
        setIsDragging(true);
    };

    const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isDragging && progressBarRef.current && playerRef.current) {
            const rect = progressBarRef.current.getBoundingClientRect();
            const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const newTime = pos * videoDuration;
            playerRef.current.seekTo(newTime, true);
        }
        setIsDragging(false);
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(() => {
            if (videoPlaying) {
                setShowControls(false);
            }
        }, 3000);
    };

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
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
        <div className="min-h-screen bg-black text-white relative">
            {/* Back Button - Always visible when not playing */}
            {!isPlaying && (
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-6 left-6 z-30 bg-black/50 hover:bg-black/70 text-white"
                    onClick={handleBack}
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
            )}

            <div className="relative h-[70vh] overflow-hidden" style={{ display: isPlaying ? 'none' : 'block' }}>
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
            <div className="px-4 md:px-8 lg:px-16 py-8 relative z-10" style={{ display: isPlaying ? 'none' : 'block' }}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Tabs */}
                        <div className="flex gap-6 border-b border-gray-700">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`pb-3 px-2 font-semibold transition-colors relative ${activeTab === 'overview'
                                        ? 'text-white'
                                        : 'text-gray-400 hover:text-gray-300'
                                    }`}
                            >
                                Overview
                                {activeTab === 'overview' && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-1 bg-red-600"
                                    />
                                )}
                            </button>

                            <button
                                onClick={() => setActiveTab('cast')}
                                className={`pb-3 px-2 font-semibold transition-colors relative flex items-center gap-2 ${activeTab === 'cast'
                                        ? 'text-white'
                                        : 'text-gray-400 hover:text-gray-300'
                                    }`}
                            >
                                <User className="h-4 w-4" />
                                Cast
                                {activeTab === 'cast' && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-1 bg-red-600"
                                    />
                                )}
                            </button>
                        </div>

                        {/* Tab Content */}
                        <AnimatePresence mode="wait">
                            {activeTab === 'overview' && (
                                <motion.div
                                    key="overview"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                    {/* Synopsis Section */}
                                    <div>
                                        <h3 className="text-xl font-semibold mb-4">Synopsis</h3>
                                        <p className={`text-base text-gray-300 leading-relaxed ${!showFullDescription ? 'line-clamp-4' : ''}`}>
                                            {anime.synopsis || "No synopsis available for this anime."}
                                        </p>
                                        {anime.synopsis && anime.synopsis.length > 200 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setShowFullDescription(!showFullDescription)}
                                                className="text-gray-400 hover:text-white p-0 h-auto mt-3 text-sm"
                                            >
                                                {showFullDescription ? 'Show less' : 'Read more'}
                                                <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${showFullDescription ? 'rotate-180' : ''}`} />
                                            </Button>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'cast' && (
                                <motion.div
                                    key="cast"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {characters.length > 0 ? (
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
                                    ) : (
                                        <div className="text-center py-12 text-gray-400">
                                            <User className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                            <p>No cast information available</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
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

            {/* Custom Video Player Modal */}
            <AnimatePresence>
                {isPlaying && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black"
                        onMouseMove={handleMouseMove}
                    >
                        <div className="relative w-full h-full">
                            {/* Video Container */}
                            <div className="w-full h-full flex items-center justify-center bg-black">
                                {videoId ? (
                                    <div className="relative w-full h-full">
                                        <div id="youtube-player" className="w-full h-full"></div>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <div className="text-6xl mb-4">🎬</div>
                                        <h3 className="text-2xl mb-2">No Trailer Available</h3>
                                        <p className="text-gray-400">Sorry, no video content is available for this anime.</p>
                                    </div>
                                )}
                            </div>

                            <AnimatePresence>
                                {showControls && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 pointer-events-none"
                                    >
                                        {/* Top Bar */}
                                        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-6 pointer-events-auto">
                                            <div className="flex items-center justify-between">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={handleCloseVideo}
                                                    className="bg-transparent hover:bg-white/10 text-white"
                                                >
                                                    <ArrowLeft className="h-6 w-6" />
                                                </Button>

                                                <div className="flex-1 mx-6">
                                                    <h2 className="text-xl font-bold">{anime.title}</h2>
                                                    <p className="text-sm text-gray-300">Episode 1</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Center Play/Pause Button */}
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={togglePlayPause}
                                                className="w-20 h-20 rounded-full bg-black/50 hover:bg-black/70 text-white opacity-0 hover:opacity-100 transition-opacity"
                                            >
                                                {videoPlaying ? (
                                                    <Pause className="h-10 w-10" />
                                                ) : (
                                                    <Play className="h-10 w-10 fill-current" />
                                                )}
                                            </Button>
                                        </div>

                                        {/* Bottom Controls Bar */}
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 pointer-events-auto">
                                            {/* Progress Bar */}
                                            <div className="mb-4">
                                                <div
                                                    ref={progressBarRef}
                                                    className="relative w-full h-1 bg-gray-600 rounded-full cursor-pointer group"
                                                    onClick={handleProgressBarClick}
                                                    onMouseDown={handleMouseDown}
                                                    onMouseUp={handleMouseUp}
                                                    onMouseMove={handleProgressBarDrag}
                                                    onMouseLeave={() => setIsDragging(false)}
                                                >
                                                    <div
                                                        className="absolute h-full bg-red-600 rounded-full transition-all group-hover:h-2"
                                                        style={{ width: `${videoProgress}%` }}
                                                    />
                                                    <div
                                                        className="absolute w-3 h-3 bg-red-600 rounded-full top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        style={{ left: `${videoProgress}%`, transform: 'translate(-50%, -50%)' }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Control Buttons */}
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={togglePlayPause}
                                                        className="bg-transparent hover:bg-white/10 text-white"
                                                    >
                                                        {videoPlaying ? (
                                                            <Pause className="h-6 w-6" />
                                                        ) : (
                                                            <Play className="h-6 w-6 fill-current" />
                                                        )}
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={skipBackward}
                                                        className="bg-transparent hover:bg-white/10 text-white"
                                                    >
                                                        <SkipBack className="h-5 w-5" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={skipForward}
                                                        className="bg-transparent hover:bg-white/10 text-white"
                                                    >
                                                        <SkipForward className="h-5 w-5" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={toggleMute}
                                                        className="bg-transparent hover:bg-white/10 text-white"
                                                    >
                                                        {videoMuted ? (
                                                            <VolumeX className="h-6 w-6" />
                                                        ) : (
                                                            <Volume2 className="h-6 w-6" />
                                                        )}
                                                    </Button>

                                                    <span className="text-sm text-white">
                                                        {formatTime(currentTime)} / {formatTime(videoDuration)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="bg-transparent hover:bg-white/10 text-white"
                                                    >
                                                        <Maximize className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
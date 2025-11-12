"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User, 
  Sparkles,
  Loader2,
  Star,
  ExternalLink,
  Play,
  Calendar,
  TrendingUp,
  Expand
} from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { AnimeData, searchAnime, getTopAnime, getAnimeByGenre, GENRE_IDS } from "@/lib/api";

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  isTyping?: boolean;
  animeCards?: AnimeData[];
}

interface AnimeCardProps {
  anime: AnimeData;
  onExpand: (anime: AnimeData) => void;
}

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

// Anime Card Component
function AnimeCard({ anime, onExpand }: AnimeCardProps) {
  const router = useRouter();

  const handleExpand = () => {
    onExpand(anime);
    router.push(`/anime/${anime.mal_id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-card border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={anime.images.jpg.large_image_url}
          alt={anime.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = anime.images.jpg.image_url || '/placeholder.png';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        {/* Score Badge */}
        {anime.score && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            {anime.score.toFixed(1)}
          </div>
        )}

        {/* Quick Info */}
        <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
          <h3 className="font-bold text-sm mb-1 line-clamp-1">{anime.title}</h3>
          <div className="flex items-center gap-2 text-xs opacity-90">
            {anime.episodes && (
              <span className="flex items-center gap-1">
                <Play className="w-3 h-3" />
                {anime.episodes} eps
              </span>
            )}
            {anime.year && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {anime.year}
              </span>
            )}
          </div>
        </div>

        {/* Expand Button */}
        <Button
          onClick={handleExpand}
          size="sm"
          className="absolute top-2 left-2 bg-primary/80 hover:bg-primary text-primary-foreground"
        >
          <Expand className="w-3 h-3 mr-1" />
          View
        </Button>
      </div>

      {/* Genres */}
      {anime.genres && anime.genres.length > 0 && (
        <div className="p-3">
          <div className="flex flex-wrap gap-1">
            {anime.genres.slice(0, 3).map((genre) => (
              <Badge key={genre.mal_id} variant="secondary" className="text-xs">
                {genre.name}
              </Badge>
            ))}
            {anime.genres.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{anime.genres.length - 3}
              </Badge>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function AnimeAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm your anime assistant! 🌟 I can help you discover new anime, discuss plots, characters, and give personalized recommendations. What would you like to know about anime today?",
      sender: 'assistant',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [genAI, setGenAI] = useState<GoogleGenerativeAI | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Initialize Gemini AI
  useEffect(() => {
    try {
      if (!GEMINI_API_KEY) {
        console.error("Gemini API key not found in environment variables");
        toast.error("AI assistant not configured properly");
        return;
      }
      const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
      setGenAI(ai);
    } catch (error) {
      console.error("Failed to initialize Gemini AI:", error);
      toast.error("Failed to initialize AI assistant");
    }
  }, []);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Function to get anime recommendations from API
  const getAnimeRecommendations = async (query: string): Promise<AnimeData[]> => {
    try {
      // Try to extract specific anime titles or genres from the query
      const lowerQuery = query.toLowerCase();
      
      // Check if user is asking for specific genres
      const genreMatches = Object.entries(GENRE_IDS).find(([genre]) => 
        lowerQuery.includes(genre.replace('_', ' ')) || lowerQuery.includes(genre)
      );

      let animeData: AnimeData[] = [];

      if (genreMatches) {
        // Get anime by genre
        const [genreName, genreId] = genreMatches;
        const response = await getAnimeByGenre(genreId, 6);
        animeData = response.data;
      } else if (lowerQuery.includes('search') || lowerQuery.includes('find') || lowerQuery.includes('recommend')) {
        // Extract potential anime title from query
        const searchTerm = query.replace(/(?:search|find|recommend|for|about|show me|tell me about)/gi, '').trim();
        if (searchTerm.length > 2) {
          const response = await searchAnime(searchTerm);
          animeData = response.data.slice(0, 6);
        } else {
          // Fallback to top anime
          const response = await getTopAnime();
          animeData = response.data.slice(0, 6);
        }
      } else {
        // Default to top anime for general queries
        const response = await getTopAnime();
        animeData = response.data.slice(0, 6);
      }

      return animeData;
    } catch (error) {
      console.error('Error fetching anime recommendations:', error);
      return [];
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isTyping || !genAI) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue.trim();
    setInputValue("");
    setIsTyping(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-preview-09-2025" });
      
      // Get anime recommendations from API if the query seems to be asking for recommendations
      const needsAnimeData = /recommend|suggest|show me|find|search|anime|best|top|good|watch|genre/i.test(currentInput);
      let animeRecommendations: AnimeData[] = [];
      
      if (needsAnimeData) {
        animeRecommendations = await getAnimeRecommendations(currentInput);
      }

      // Create a context-aware prompt for anime discussions
      const animeContext = `You are an expert anime assistant with deep knowledge of anime, manga, characters, plots, genres, and recommendations. You're enthusiastic and knowledgeable about anime culture. 

${animeRecommendations.length > 0 ? 
  `I have found these anime that might be relevant to the user's request:
  ${animeRecommendations.map(anime => 
    `- ${anime.title} (Score: ${anime.score || 'N/A'}, Episodes: ${anime.episodes || 'N/A'}, Genres: ${anime.genres?.map(g => g.name).join(', ') || 'N/A'})`
  ).join('\n  ')}
  
  Please provide a helpful response about these anime or answer the user's question. If these anime are relevant, mention them in your response but keep it conversational and engaging. Don't just list them - provide context and insights.` 
  : ''
}

Keep responses conversational, helpful, and engaging. If asked about anime recommendations, provide specific insights and explanations.

User question: ${currentInput}`;

      const result = await model.generateContent(animeContext);
      const response = await result.response;
      const text = response.text();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: text,
        sender: 'assistant',
        timestamp: new Date(),
        animeCards: animeRecommendations.length > 0 ? animeRecommendations : undefined
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I'm having trouble connecting right now. Please try again in a moment! 🤖",
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error("Failed to get AI response");
    } finally {
      setIsTyping(false);
    }
  };

  const handleAnimeExpand = (anime: AnimeData) => {
    // This will be handled by the AnimeCard component
    toast.success(`Opening details for ${anime.title}`);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        content: "Chat cleared! What anime topic would you like to explore? ✨",
        sender: 'assistant',
        timestamp: new Date()
      }
    ]);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2 }}
      >
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Button
            onClick={() => setIsOpen(true)}
            size="lg"
            className="rounded-full h-16 w-16 shadow-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 hover:from-purple-600 hover:via-pink-600 hover:to-indigo-600 border-0"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-8 w-8" />
            </motion.div>
          </Button>
        </motion.div>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed bottom-6 right-6 z-50"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
          >
            <Card className="w-[450px] h-[700px] shadow-2xl border-2 border-purple-200 dark:border-purple-800 bg-background/95 backdrop-blur-sm">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-white rounded-t-lg">
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ 
                      rotate: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Bot className="h-6 w-6" />
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-lg">Anime Assistant</h3>
                    <p className="text-xs opacity-90">Powered by Gemini AI</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearChat}
                    className="text-white hover:bg-white/20"
                  >
                    Clear
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <CardContent className="p-0 h-[550px]">
                <ScrollArea className="h-full" ref={scrollAreaRef}>
                  <div className="p-4 space-y-4">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${
                          message.sender === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`flex max-w-[90%] ${
                            message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                          } items-start gap-2`}
                        >
                          <div
                            className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                              message.sender === 'user'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                            }`}
                          >
                            {message.sender === 'user' ? (
                              <User className="h-4 w-4" />
                            ) : (
                              <Bot className="h-4 w-4" />
                            )}
                          </div>
                          <div className="flex flex-col gap-3">
                            <div
                              className={`rounded-lg px-3 py-2 ${
                                message.sender === 'user'
                                  ? 'bg-blue-500 text-white'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                              <p className="text-xs opacity-70 mt-1">
                                {message.timestamp.toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                            
                            {/* Anime Cards */}
                            {message.animeCards && message.animeCards.length > 0 && (
                              <div className="grid grid-cols-2 gap-3 mt-2 max-w-sm">
                                {message.animeCards.slice(0, 4).map((anime) => (
                                  <AnimeCard
                                    key={anime.mal_id}
                                    anime={anime}
                                    onExpand={handleAnimeExpand}
                                  />
                                ))}
                              </div>
                            )}
                            
                            {/* Show more button if there are more than 4 cards */}
                            {message.animeCards && message.animeCards.length > 4 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // Add remaining anime cards
                                  const updatedMessages = messages.map(msg => {
                                    if (msg.id === message.id) {
                                      return {
                                        ...msg,
                                        animeCards: msg.animeCards
                                      };
                                    }
                                    return msg;
                                  });
                                  // For demo, just show a toast
                                  toast.info(`${(message.animeCards?.length || 0) - 4} more recommendations available`);
                                }}
                                className="self-start"
                              >
                                <TrendingUp className="w-3 h-3 mr-1" />
                                +{(message.animeCards?.length || 0) - 4} more
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-start"
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center">
                            <Bot className="h-4 w-4" />
                          </div>
                          <div className="bg-muted rounded-lg px-3 py-2">
                            <div className="flex items-center gap-1">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span className="text-sm">Thinking...</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Input Area */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me about anime..."
                    className="flex-1"
                    disabled={isTyping}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!inputValue.trim() || isTyping}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Ask about anime recommendations, plots, characters & more!
                </p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
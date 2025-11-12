import { AnimeData } from '../api';

export interface AnimeState {
  // Anime lists
  topAnime: AnimeData[];
  seasonalAnime: AnimeData[];
  searchResults: AnimeData[];
  categoryAnime: Record<string, AnimeData[]>;
  recommendations: AnimeData[];
  
  // Single anime
  currentAnime: AnimeData | null;
  animeDetails: Record<number, AnimeData>;
  animeCharacters: Record<number, any[]>;
  animeRecommendations: Record<number, AnimeData[]>;
  
  // Loading states
  loading: {
    topAnime: boolean;
    seasonalAnime: boolean;
    search: boolean;
    categories: Record<string, boolean>;
    currentAnime: boolean;
    characters: boolean;
    recommendations: boolean;
  };
  
  // Error states
  error: {
    topAnime: string | null;
    seasonalAnime: string | null;
    search: string | null;
    categories: Record<string, string | null>;
    currentAnime: string | null;
    characters: string | null;
    recommendations: string | null;
  };
  
  // UI state
  searchQuery: string;
  isSearching: boolean;
  selectedCategory: string | null;
}

export interface AsyncThunkConfig {
  state: {
    anime: AnimeState;
  };
  rejectValue: string;
}

import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './index';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Selectors
export const useAnimeState = () => useAppSelector((state) => state.anime);

export const useTopAnime = () => useAppSelector((state) => ({
  data: state.anime.topAnime,
  loading: state.anime.loading.topAnime,
  error: state.anime.error.topAnime,
}));

export const useSeasonalAnime = () => useAppSelector((state) => ({
  data: state.anime.seasonalAnime,
  loading: state.anime.loading.seasonalAnime,
  error: state.anime.error.seasonalAnime,
}));

export const useSearchResults = () => useAppSelector((state) => ({
  data: state.anime.searchResults,
  loading: state.anime.loading.search,
  error: state.anime.error.search,
  query: state.anime.searchQuery,
  isSearching: state.anime.isSearching,
}));

export const useCategoryAnime = (category: string) => useAppSelector((state) => ({
  data: state.anime.categoryAnime[category] || [],
  loading: state.anime.loading.categories[category] || false,
  error: state.anime.error.categories[category] || null,
}));

export const useCurrentAnime = () => useAppSelector((state) => ({
  data: state.anime.currentAnime,
  loading: state.anime.loading.currentAnime,
  error: state.anime.error.currentAnime,
}));

export const useAnimeDetails = (animeId: number) => useAppSelector((state) => ({
  data: state.anime.animeDetails[animeId] || null,
  characters: state.anime.animeCharacters[animeId] || [],
  recommendations: state.anime.animeRecommendations[animeId] || [],
  loading: {
    details: state.anime.loading.currentAnime,
    characters: state.anime.loading.characters,
    recommendations: state.anime.loading.recommendations,
  },
  error: {
    details: state.anime.error.currentAnime,
    characters: state.anime.error.characters,
    recommendations: state.anime.error.recommendations,
  },
}));

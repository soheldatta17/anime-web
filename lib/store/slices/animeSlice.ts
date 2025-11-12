import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  getTopAnime, 
  getSeasonalAnime, 
  searchAnime, 
  getAnimeById, 
  getAnimeByGenre,
  getAnimeRecommendations,
  getAnimeCharacters,
  AnimeData 
} from '../../api';
import { AnimeState, AsyncThunkConfig } from '../types';

// Async Thunks for API calls
export const fetchTopAnime = createAsyncThunk<
  AnimeData[],
  void,
  AsyncThunkConfig
>('anime/fetchTopAnime', async (_, { rejectWithValue }) => {
  try {
    const response = await getTopAnime();
    return response.data;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch top anime');
  }
});

export const fetchSeasonalAnime = createAsyncThunk<
  AnimeData[],
  void,
  AsyncThunkConfig
>('anime/fetchSeasonalAnime', async (_, { rejectWithValue }) => {
  try {
    const response = await getSeasonalAnime();
    return response.data;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch seasonal anime');
  }
});

export const searchAnimeThunk = createAsyncThunk<
  AnimeData[],
  string,
  AsyncThunkConfig
>('anime/searchAnime', async (query, { rejectWithValue }) => {
  try {
    const response = await searchAnime(query);
    return response.data;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to search anime');
  }
});

export const fetchAnimeByGenre = createAsyncThunk<
  { category: string; data: AnimeData[] },
  { category: string; genreId: number },
  AsyncThunkConfig
>('anime/fetchAnimeByGenre', async ({ category, genreId }, { rejectWithValue }) => {
  try {
    const response = await getAnimeByGenre(genreId);
    return { category, data: response.data };
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch anime by genre');
  }
});

export const fetchAnimeDetails = createAsyncThunk<
  AnimeData,
  number,
  AsyncThunkConfig
>('anime/fetchAnimeDetails', async (id, { rejectWithValue }) => {
  try {
    const response = await getAnimeById(id);
    return response.data;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch anime details');
  }
});

export const fetchAnimeCharacters = createAsyncThunk<
  { animeId: number; characters: any[] },
  number,
  AsyncThunkConfig
>('anime/fetchAnimeCharacters', async (animeId, { rejectWithValue }) => {
  try {
    const response = await getAnimeCharacters(animeId);
    return { animeId, characters: response.data };
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch anime characters');
  }
});

export const fetchAnimeRecommendations = createAsyncThunk<
  { animeId: number; recommendations: AnimeData[] },
  number,
  AsyncThunkConfig
>('anime/fetchAnimeRecommendations', async (animeId, { rejectWithValue }) => {
  try {
    const response = await getAnimeRecommendations(animeId);
    return { animeId, recommendations: response.data };
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch anime recommendations');
  }
});

// Initial state
const initialState: AnimeState = {
  // Anime lists
  topAnime: [],
  seasonalAnime: [],
  searchResults: [],
  categoryAnime: {},
  recommendations: [],
  
  // Single anime
  currentAnime: null,
  animeDetails: {},
  animeCharacters: {},
  animeRecommendations: {},
  
  // Loading states
  loading: {
    topAnime: false,
    seasonalAnime: false,
    search: false,
    categories: {},
    currentAnime: false,
    characters: false,
    recommendations: false,
  },
  
  // Error states
  error: {
    topAnime: null,
    seasonalAnime: null,
    search: null,
    categories: {},
    currentAnime: null,
    characters: null,
    recommendations: null,
  },
  
  // UI state
  searchQuery: '',
  isSearching: false,
  selectedCategory: null,
};

// Anime slice
const animeSlice = createSlice({
  name: 'anime',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setIsSearching: (state, action: PayloadAction<boolean>) => {
      state.isSearching = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
      state.isSearching = false;
      state.error.search = null;
    },
    setCurrentAnime: (state, action: PayloadAction<AnimeData | null>) => {
      state.currentAnime = action.payload;
    },
    clearErrors: (state) => {
      state.error = {
        topAnime: null,
        seasonalAnime: null,
        search: null,
        categories: {},
        currentAnime: null,
        characters: null,
        recommendations: null,
      };
    },
  },
  extraReducers: (builder) => {
    // Top Anime
    builder
      .addCase(fetchTopAnime.pending, (state) => {
        state.loading.topAnime = true;
        state.error.topAnime = null;
      })
      .addCase(fetchTopAnime.fulfilled, (state, action) => {
        state.loading.topAnime = false;
        state.topAnime = action.payload;
        state.error.topAnime = null;
      })
      .addCase(fetchTopAnime.rejected, (state, action) => {
        state.loading.topAnime = false;
        state.error.topAnime = action.payload || 'Failed to fetch top anime';
      });

    // Seasonal Anime
    builder
      .addCase(fetchSeasonalAnime.pending, (state) => {
        state.loading.seasonalAnime = true;
        state.error.seasonalAnime = null;
      })
      .addCase(fetchSeasonalAnime.fulfilled, (state, action) => {
        state.loading.seasonalAnime = false;
        state.seasonalAnime = action.payload;
        state.error.seasonalAnime = null;
      })
      .addCase(fetchSeasonalAnime.rejected, (state, action) => {
        state.loading.seasonalAnime = false;
        state.error.seasonalAnime = action.payload || 'Failed to fetch seasonal anime';
      });

    // Search Anime
    builder
      .addCase(searchAnimeThunk.pending, (state) => {
        state.loading.search = true;
        state.error.search = null;
      })
      .addCase(searchAnimeThunk.fulfilled, (state, action) => {
        state.loading.search = false;
        state.searchResults = action.payload;
        state.error.search = null;
      })
      .addCase(searchAnimeThunk.rejected, (state, action) => {
        state.loading.search = false;
        state.error.search = action.payload || 'Failed to search anime';
      });

    // Anime by Genre
    builder
      .addCase(fetchAnimeByGenre.pending, (state, action) => {
        const category = action.meta.arg.category;
        state.loading.categories[category] = true;
        state.error.categories[category] = null;
      })
      .addCase(fetchAnimeByGenre.fulfilled, (state, action) => {
        const { category, data } = action.payload;
        state.loading.categories[category] = false;
        state.categoryAnime[category] = data;
        state.error.categories[category] = null;
      })
      .addCase(fetchAnimeByGenre.rejected, (state, action) => {
        const category = action.meta.arg.category;
        state.loading.categories[category] = false;
        state.error.categories[category] = action.payload || 'Failed to fetch category anime';
      });

    // Anime Details
    builder
      .addCase(fetchAnimeDetails.pending, (state) => {
        state.loading.currentAnime = true;
        state.error.currentAnime = null;
      })
      .addCase(fetchAnimeDetails.fulfilled, (state, action) => {
        state.loading.currentAnime = false;
        state.currentAnime = action.payload;
        state.animeDetails[action.payload.mal_id] = action.payload;
        state.error.currentAnime = null;
      })
      .addCase(fetchAnimeDetails.rejected, (state, action) => {
        state.loading.currentAnime = false;
        state.error.currentAnime = action.payload || 'Failed to fetch anime details';
      });

    // Anime Characters
    builder
      .addCase(fetchAnimeCharacters.pending, (state) => {
        state.loading.characters = true;
        state.error.characters = null;
      })
      .addCase(fetchAnimeCharacters.fulfilled, (state, action) => {
        const { animeId, characters } = action.payload;
        state.loading.characters = false;
        state.animeCharacters[animeId] = characters;
        state.error.characters = null;
      })
      .addCase(fetchAnimeCharacters.rejected, (state, action) => {
        state.loading.characters = false;
        state.error.characters = action.payload || 'Failed to fetch anime characters';
      });

    // Anime Recommendations
    builder
      .addCase(fetchAnimeRecommendations.pending, (state) => {
        state.loading.recommendations = true;
        state.error.recommendations = null;
      })
      .addCase(fetchAnimeRecommendations.fulfilled, (state, action) => {
        const { animeId, recommendations } = action.payload;
        state.loading.recommendations = false;
        state.animeRecommendations[animeId] = recommendations;
        state.error.recommendations = null;
      })
      .addCase(fetchAnimeRecommendations.rejected, (state, action) => {
        state.loading.recommendations = false;
        state.error.recommendations = action.payload || 'Failed to fetch anime recommendations';
      });
  },
});

export const {
  setSearchQuery,
  setIsSearching,
  setSelectedCategory,
  clearSearchResults,
  setCurrentAnime,
  clearErrors,
} = animeSlice.actions;

export default animeSlice.reducer;

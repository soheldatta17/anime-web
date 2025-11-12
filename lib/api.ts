import axios from 'axios';

export interface AnimeData {
  mal_id: number;
  title: string;
  title_english?: string;
  title_japanese?: string;
  title_synonyms?: string[];
  synopsis: string;
  episodes: number;
  score: number;
  scored_by?: number;
  rank?: number;
  popularity?: number;
  members?: number;
  favorites?: number;
  type?: string;
  source?: string;
  status?: string;
  airing?: boolean;
  aired?: {
    from?: string;
    to?: string;
    string?: string;
  };
  duration?: string;
  rating?: string;
  season?: string;
  year?: number;
  background?: string;
  images: {
    jpg: {
      large_image_url: string;
      image_url?: string;
      small_image_url?: string;
    };
    webp?: {
      large_image_url?: string;
      image_url?: string;
      small_image_url?: string;
    };
  };
  trailer?: {
    youtube_id?: string;
    url?: string;
    embed_url?: string;
  };
  studios?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
  genres?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
  themes?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
  demographics?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
  producers?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
  licensors?: Array<{
    mal_id: number;
    name: string;
    url?: string;
  }>;
}

export interface ApiResponse {
  data: AnimeData[];
}

const api = axios.create({
  baseURL: 'https://api.jikan.moe/v4',
  timeout: 10000,
  headers: {
    'Accept': 'application/json',
  },
});

let requestQueue: Promise<any>[] = [];
const RATE_LIMIT_DELAY = 1000; // 1 second delay between requests

const enqueueRequest = async <T>(request: () => Promise<T>): Promise<T> => {
  const promise = (async () => {
    if (requestQueue.length > 0) {
      await Promise.all(requestQueue);
      await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY));
    }
    return request();
  })();

  requestQueue.push(promise);
  const result = await promise;
  requestQueue = requestQueue.filter(p => p !== promise);
  return result;
};

export const getTopAnime = async (): Promise<ApiResponse> => {
  return enqueueRequest(async () => {
    const response = await api.get('/top/anime', {
      params: {
        limit: 20,
      },
    });
    return response.data;
  });
};

export const getSeasonalAnime = async (): Promise<ApiResponse> => {
  return enqueueRequest(async () => {
    const response = await api.get('/seasons/now', {
      params: {
        limit: 16,
      },
    });
    return response.data;
  });
};

export const searchAnime = async (query: string): Promise<ApiResponse> => {
  return enqueueRequest(async () => {
    const response = await api.get('/anime', {
      params: {
        q: query,
        limit: 20,
      },
    });
    return response.data;
  });
};

export const getAnimeById = async (id: number): Promise<{ data: AnimeData }> => {
  return enqueueRequest(async () => {
    const response = await api.get(`/anime/${id}`);
    return response.data;
  });
};

export const getAnimeRecommendations = async (id: number): Promise<ApiResponse> => {
  return enqueueRequest(async () => {
    const response = await api.get(`/anime/${id}/recommendations`);
    return {
      data: response.data.data.map((rec: any) => rec.entry)
    };
  });
};

export const getAnimeCharacters = async (id: number) => {
  return enqueueRequest(async () => {
    const response = await api.get(`/anime/${id}/characters`);
    return response.data;
  });
};

export const getAnimeByGenre = async (genreId: number, limit: number = 12): Promise<ApiResponse> => {
  return enqueueRequest(async () => {
    const response = await api.get('/anime', {
      params: {
        genres: genreId,
        limit: limit,
        order_by: 'score',
        sort: 'desc',
      },
    });
    return response.data;
  });
};

// Genre IDs from MyAnimeList API
export const GENRE_IDS = {
  action: 1,
  adventure: 2,
  comedy: 4,
  drama: 8,
  fantasy: 10,
  horror: 14,
  mystery: 7,
  romance: 22,
  'sci-fi': 24,
  thriller: 41,
  supernatural: 37,
  slice_of_life: 36,
} as const;
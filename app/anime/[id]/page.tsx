import { AnimeDetail } from "./client";
import { getAnimeById } from "@/lib/api";

interface AnimePageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: AnimePageProps) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) {
      return {
        title: 'Invalid Anime | AniStream',
        description: 'Anime not found',
      };
    }

    const response = await getAnimeById(id);
    const anime = response.data;

    return {
      title: `${anime.title} | AniStream`,
      description: anime.synopsis?.substring(0, 160) || `Watch ${anime.title} on AniStream`,
      openGraph: {
        title: anime.title,
        description: anime.synopsis?.substring(0, 160) || `Watch ${anime.title} on AniStream`,
        images: [anime.images.jpg.large_image_url],
      },
      twitter: {
        card: 'summary_large_image',
        title: anime.title,
        description: anime.synopsis?.substring(0, 160) || `Watch ${anime.title} on AniStream`,
        images: [anime.images.jpg.large_image_url],
      },
    };
  } catch (error) {
    return {
      title: 'Anime Not Found | AniStream',
      description: 'The requested anime could not be found',
    };
  }
}

export default function AnimePage({ params }: AnimePageProps) {
  return <AnimeDetail animeId={params.id} />;
}

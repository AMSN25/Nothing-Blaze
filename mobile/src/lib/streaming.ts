export interface StreamProvider {
  id: string
  name: string
  note: string
  getMovieUrl: (id: number | string) => string
  getTvUrl: (id: number | string, season?: number, episode?: number) => string
}

/** Same source list as the web player. Mobile opens them in the system browser. */
export const STREAM_PROVIDERS: StreamProvider[] = [
  {
    id: 'vidly',
    name: 'Vidly',
    note: 'Primary source',
    getMovieUrl: (id) => `https://vidly.pro/movie/${id}`,
    getTvUrl: (id, season = 1, episode = 1) => `https://vidly.pro/tv/${id}/${season}/${episode}`,
  },
  {
    id: 'vidbolt',
    name: 'Vidbolt',
    note: 'Fallback source',
    getMovieUrl: (id) => `https://vidbolt.xyz/movie/${id}`,
    getTvUrl: (id, season = 1, episode = 1) =>
      `https://vidbolt.xyz/tv/${id}/${season}/${episode}`,
  },
  {
    id: 'vidrift',
    name: 'Vidrift',
    note: 'Fallback source',
    getMovieUrl: (id) => `https://embed.vidrift.in/embed/movie/${id}`,
    getTvUrl: (id, season = 1, episode = 1) =>
      `https://embed.vidrift.in/embed/tv/${id}/${season}/${episode}`,
  },
  {
    id: 'vidy',
    name: 'Vidy',
    note: 'Fallback source',
    getMovieUrl: (id) => `https://www.vidy.st/movie/${id}`,
    getTvUrl: (id, season = 1, episode = 1) => `https://www.vidy.st/tv/${id}/${season}/${episode}`,
  },
]

export function streamUrl(
  provider: StreamProvider,
  kind: 'movie' | 'tv',
  id: number,
  season = 1,
  episode = 1,
): string {
  const url = kind === 'tv' ? provider.getTvUrl(id, season, episode) : provider.getMovieUrl(id)
  return url.includes('?') ? `${url}&autoplay=1` : `${url}?autoplay=1`
}

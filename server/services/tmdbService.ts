import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

export const tmdbService = {
  getPopularMovies: async (page = 1) => {
    const response = await tmdb.get('/movie/popular', { params: { page } });
    return response.data;
  },
  getTrendingMovies: async (timeWindow = 'day') => {
    const response = await tmdb.get(`/trending/movie/${timeWindow}`);
    return response.data;
  },
  getMovieDetails: async (id: number) => {
    const response = await tmdb.get(`/movie/${id}`, {
      params: { append_to_response: 'videos,credits,similar' },
    });
    return response.data;
  },
  searchMovies: async (query: string, page = 1) => {
    const response = await tmdb.get('/search/movie', { params: { query, page } });
    return response.data;
  },
};

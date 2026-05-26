import type { Genre, Movie, MovieDetail, MovieSearchResult } from '../types/movie'

const BASE_URL = import.meta.env.VITE_API_BASE_URL

interface ApiErrorBody {
    message?: string
    errorCode?: string
    statusCode?: number
}

class ApiError extends Error {
    readonly status: number
    readonly errorCode?: string

    constructor(message: string, status: number, errorCode?: string) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.errorCode = errorCode
    }
}

async function request<T>(path: string): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as ApiErrorBody
        throw new ApiError(
            body.message ?? `Request failed with status ${response.status}`,
            response.status,
            body.errorCode,
        )
    }

    return response.json() as Promise<T>
}

export const getPopularMovies = async (): Promise<Movie[]> => {
    const data = await request<MovieSearchResult>('/movies/popular')
    return data.results
}

export const searchMovies = async (query: string): Promise<Movie[]> => {
    const data = await request<MovieSearchResult>(
        `/movies/search?query=${encodeURIComponent(query)}`,
    )
    return data.results
}

export const getMovieById = (id: number): Promise<MovieDetail> => {
    return request<MovieDetail>(`/movies/${id}`)
}

export type TrendingTimeWindow = 'day' | 'week'

export const getTrendingMovies = async (
    timeWindow: TrendingTimeWindow = 'day',
): Promise<Movie[]> => {
    const data = await request<MovieSearchResult>(
        `/movies/trending?timeWindow=${timeWindow}`,
    )
    return data.results
}

export const getGenres = (): Promise<Genre[]> => {
    return request<Genre[]>('/movies/genres')
}

export interface DiscoverParams {
    withGenres?: string
    sortBy?: string
    year?: number
    voteAverageGte?: number
    page?: number
}

export const discoverMovies = async (params: DiscoverParams = {}): Promise<Movie[]> => {
    const qs = new URLSearchParams()
    if (params.withGenres) qs.set('withGenres', params.withGenres)
    if (params.sortBy) qs.set('sortBy', params.sortBy)
    if (params.year !== undefined) qs.set('year', String(params.year))
    if (params.voteAverageGte !== undefined) qs.set('voteAverageGte', String(params.voteAverageGte))
    if (params.page !== undefined) qs.set('page', String(params.page))
    const query = qs.toString()
    const data = await request<MovieSearchResult>(
        `/movies${query ? `?${query}` : ''}`,
    )
    return data.results
}

export { ApiError }

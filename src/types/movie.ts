export interface Movie {
    id: number;
    title: string;
    overview: string;
    releaseDate: string;
    posterPath: string | null;
    backdropPath: string | null;
    voteAverage: number;
    voteCount: number;
    popularity: number;
    originalLanguage: string;
    originalTitle: string;
    genreIds: number[];
    adult: boolean;
    video: boolean;
}

export interface MovieSearchResult {
    page: number;
    results: Movie[];
    totalPages: number;
    totalResults: number;
}

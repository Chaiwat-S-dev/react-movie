import MovieCard from '../components/MovieCard'
import { useEffect, useState } from 'react'
import {
    ApiError,
    discoverMovies,
    getGenres,
    getPopularMovies,
    searchMovies,
} from '../services/api'
import '../css/Home.css'
import type { Genre, Movie } from '../types/movie'

function Home() {
    const [search, setSearch] = useState('')
    const [movies, setMovies] = useState<Movie[]>([])
    const [genres, setGenres] = useState<Genre[]>([])
    const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)

    // Genres are static for the session — fetch once
    useEffect(() => {
        getGenres()
            .then(setGenres)
            .catch((err: unknown) => {
                console.error('Failed to load genres', err)
            })
    }, [])

    // List source depends on selectedGenreId:
    // - null  → popular
    // - id    → discover with that genre
    // Search is independent and overrides the list until next genre change.
    useEffect(() => {
        let cancelled = false
        const fetchList = async () => {
            setLoading(true)
            setError('')
            try {
                const data =
                    selectedGenreId !== null
                        ? await discoverMovies({ withGenres: String(selectedGenreId) })
                        : await getPopularMovies()
                if (!cancelled) setMovies(data)
            } catch (err) {
                if (cancelled) return
                console.error(err)
                setError(
                    err instanceof ApiError ? err.message : 'Failed to fetch movies',
                )
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        fetchList()
        return () => {
            cancelled = true
        }
    }, [selectedGenreId])

    const onSearch = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (search.trim() === '') return
        if (loading) return
        setLoading(true)
        setError('')
        try {
            const results = await searchMovies(search)
            setMovies(results)
        } catch (err) {
            console.error(err)
            setError(
                err instanceof ApiError ? err.message : 'Failed to search movies',
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="home">
            <form className="search-form" onSubmit={onSearch}>
                <input
                    type="text"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-input"
                />
                <button type="submit" className="search-button">
                    Search
                </button>
            </form>

            {genres.length > 0 && (
                <div className="genre-filter" role="tablist" aria-label="Filter by genre">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedGenreId === null}
                        className={`genre-pill ${selectedGenreId === null ? 'active' : ''}`}
                        onClick={() => setSelectedGenreId(null)}
                    >
                        All
                    </button>
                    {genres.map((g) => (
                        <button
                            key={g.id}
                            type="button"
                            role="tab"
                            aria-selected={selectedGenreId === g.id}
                            className={`genre-pill ${selectedGenreId === g.id ? 'active' : ''}`}
                            onClick={() => setSelectedGenreId(g.id)}
                        >
                            {g.name}
                        </button>
                    ))}
                </div>
            )}

            <h1>{selectedGenreId === null ? 'Popular' : genres.find((g) => g.id === selectedGenreId)?.name ?? 'Movies'}</h1>
            {error && <div className="error-message">{error}</div>}
            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div className="movies-grid">
                    {movies.map((movie) => (
                        <MovieCard movie={movie} key={movie.id} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default Home

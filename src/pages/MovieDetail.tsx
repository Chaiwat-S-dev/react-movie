import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, getMovieById } from '../services/api'
import { useMovieContext } from '../contexts/MovieContext'
import type { MovieDetail as MovieDetailType } from '../types/movie'
import '../css/MovieDetail.css'

function formatRuntime(minutes: number | null): string {
    if (!minutes) return '—'
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h === 0) return `${m}m`
    if (m === 0) return `${h}h`
    return `${h}h ${m}m`
}

function formatYear(releaseDate: string): string {
    if (!releaseDate) return '—'
    return releaseDate.slice(0, 4)
}

function MovieDetail() {
    const { id } = useParams<{ id: string }>()
    const numericId = id !== undefined ? Number(id) : NaN
    const isValidId = Number.isFinite(numericId)

    const [movie, setMovie] = useState<MovieDetailType | null>(null)
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState('')
    const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext()

    useEffect(() => {
        if (!isValidId) return
        let cancelled = false
        getMovieById(numericId)
            .then((data) => {
                if (!cancelled) setMovie(data)
            })
            .catch((err: unknown) => {
                if (cancelled) return
                if (err instanceof ApiError && err.status === 404) {
                    setFetchError('Movie not found')
                } else if (err instanceof ApiError) {
                    setFetchError(err.message)
                } else {
                    setFetchError('Failed to load movie')
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [numericId, isValidId])

    if (!isValidId) {
        return (
            <div className="detail-state detail-state--error">
                <p>Invalid movie id</p>
                <Link to="/" className="back-link">← Back to home</Link>
            </div>
        )
    }
    if (loading) {
        return <div className="detail-state">Loading...</div>
    }
    if (fetchError) {
        return (
            <div className="detail-state detail-state--error">
                <p>{fetchError}</p>
                <Link to="/" className="back-link">← Back to home</Link>
            </div>
        )
    }
    if (!movie) return null

    const favorite = isFavorite(movie)
    const onFavoriteClick = () => {
        if (favorite) removeFromFavorites(movie)
        else addToFavorites(movie)
    }

    return (
        <article className="movie-detail">
            <div
                className="detail-backdrop"
                style={
                    movie.backdropPath
                        ? {
                              backgroundImage: `url(https://image.tmdb.org/t/p/w1280${movie.backdropPath})`,
                          }
                        : undefined
                }
            >
                <div className="detail-backdrop-overlay" />
            </div>

            <div className="detail-content">
                <div className="detail-poster">
                    {movie.posterPath ? (
                        <img
                            src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
                            alt={movie.title}
                        />
                    ) : (
                        <div className="detail-poster-placeholder">
                            <span>No Image</span>
                        </div>
                    )}
                </div>

                <div className="detail-info">
                    <h1>{movie.title}</h1>
                    {movie.tagline && <p className="detail-tagline">{movie.tagline}</p>}

                    <div className="detail-meta">
                        <span>{formatYear(movie.releaseDate)}</span>
                        <span className="dot" aria-hidden="true">•</span>
                        <span>{formatRuntime(movie.runtime)}</span>
                        <span className="dot" aria-hidden="true">•</span>
                        <span className="rating">
                            ★ {movie.voteAverage.toFixed(1)}
                            <span className="rating-count"> ({movie.voteCount.toLocaleString()})</span>
                        </span>
                    </div>

                    {movie.genres.length > 0 && (
                        <ul className="detail-genres">
                            {movie.genres.map((g) => (
                                <li key={g.id} className="genre-pill">{g.name}</li>
                            ))}
                        </ul>
                    )}

                    <button
                        className={`detail-favorite-btn ${favorite ? 'active' : ''}`}
                        onClick={onFavoriteClick}
                    >
                        {favorite ? '♥ Remove from favorites' : '♡ Add to favorites'}
                    </button>

                    <section className="detail-overview">
                        <h2>Overview</h2>
                        <p>{movie.overview || 'No overview available.'}</p>
                    </section>
                </div>
            </div>
        </article>
    )
}

export default MovieDetail

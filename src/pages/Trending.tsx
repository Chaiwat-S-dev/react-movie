import { useEffect, useState } from 'react'
import MovieCard from '../components/MovieCard'
import { ApiError, getTrendingMovies } from '../services/api'
import type { Movie } from '../types/movie'
import type { TrendingTimeWindow } from '../services/api'
import '../css/Trending.css'

function Trending() {
    const [timeWindow, setTimeWindow] = useState<TrendingTimeWindow>('day')
    const [movies, setMovies] = useState<Movie[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        const fetch = async () => {
            setLoading(true)
            setError('')
            try {
                const data = await getTrendingMovies(timeWindow)
                if (!cancelled) setMovies(data)
            } catch (err) {
                if (cancelled) return
                console.error(err)
                setError(
                    err instanceof ApiError ? err.message : 'Failed to load trending movies',
                )
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        fetch()
        return () => {
            cancelled = true
        }
    }, [timeWindow])

    return (
        <div className="trending">
            <header className="trending-header">
                <h1>Trending</h1>
                <div className="time-window-toggle" role="tablist" aria-label="Time window">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={timeWindow === 'day'}
                        className={timeWindow === 'day' ? 'active' : ''}
                        onClick={() => setTimeWindow('day')}
                    >
                        Today
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={timeWindow === 'week'}
                        className={timeWindow === 'week' ? 'active' : ''}
                        onClick={() => setTimeWindow('week')}
                    >
                        This Week
                    </button>
                </div>
            </header>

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

export default Trending

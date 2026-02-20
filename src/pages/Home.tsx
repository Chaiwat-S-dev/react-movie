import MovieCard from '../components/MovieCard'
import { useState, useEffect } from 'react'
import { searchMovies, getPopularMovies } from '../services/api'
import '../css/Home.css'
import type { Movie } from '../types/movie'

function Home() {
    const [search, setSearch] = useState('')
    const [movies, setMovies] = useState<Movie[]>([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const popularMovies = await getPopularMovies()
                setMovies(popularMovies)
            } catch (error) {
                console.log(error)
                setError('Failed to fetch movies')
            } finally {
                setLoading(false)
            }
        }
        fetchMovies()
    }, [])

    const onSearch = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (search.trim() === '') return
        if (loading) return
        setLoading(true)
        try {
            const searchResults = await searchMovies(search)
            setMovies(searchResults)
        } catch (error) {
            console.log(error)
            setError('Failed to search movies')
        } finally {
            setLoading(false)
            setSearch('')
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
                    className="search-input" />
                <button type="submit" className="search-button">Search</button>
            </form>

            <h1>Home</h1>
            {error && <div className="error-message">{error}</div>}
            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div className="movies-grid">
                    {movies.map((movie: Movie) => (
                        (movie.title.toLowerCase().includes(search.toLowerCase()) && <MovieCard movie={movie} key={movie.title} />)
                    ))}
                </div>
            )}
        </div>
    )
}

export default Home

import '../css/Favorites.css'
import { useMovieContext } from '../contexts/MovieContext'
import MovieCard from '../components/MovieCard'
import type { Movie } from '../types/movie'

function Favorites() {
    const { favorites } = useMovieContext()

    if (favorites.length > 0) {
        return (
            <div className="favorites">
                <h2>Favorites</h2>
                <div className="movies-grid">
                    {favorites.map((movie: Movie) => (
                        <MovieCard movie={movie} key={movie.id} />
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="favorites-empty">
            <h2>No Favorites Movies Yet</h2>
            <p>Click on the heart icon to add a movie to your favorites</p>
        </div>
    )
}

export default Favorites

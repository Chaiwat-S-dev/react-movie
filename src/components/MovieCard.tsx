import { Link } from 'react-router-dom'
import '../css/MovieCard.css'
import { useMovieContext } from '../contexts/MovieContext'
import type { Movie } from '../types/movie'

function MovieCard({ movie }: { movie: Movie }) {
    const { isFavorite, addToFavorites, removeFromFavorites } = useMovieContext()
    const favorite = isFavorite(movie)

    function onFavouriteClick(e: React.MouseEvent<HTMLButtonElement>) {
        e.preventDefault()
        if (favorite) {
            removeFromFavorites(movie)
        } else {
            addToFavorites(movie)
        }
    }

    return (
        <div className="movie-card">
            <Link to={`/movies/${movie.id}`} className="movie-card-link">
                <div className="movie-poster">
                    {movie.posterPath ? (
                        <img
                            src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
                            alt={movie.title}
                        />
                    ) : (
                        <div
                            className="movie-poster-placeholder"
                            role="img"
                            aria-label={`No poster available for ${movie.title}`}
                        >
                            <span className="placeholder-label">No Image</span>
                            <span className="placeholder-title">{movie.title}</span>
                        </div>
                    )}
                </div>
                <div className="movie-info">
                    <h3>{movie.title}</h3>
                    <p>{movie.releaseDate}</p>
                </div>
            </Link>
            <div className="movie-overlay" aria-hidden="true">
                <button
                    className={`favorite-btn ${favorite ? 'active' : ''}`}
                    onClick={onFavouriteClick}
                    aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    ♥
                </button>
            </div>
        </div>
    )
}

export default MovieCard

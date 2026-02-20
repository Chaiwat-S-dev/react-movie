import { createContext, useContext, useState, useEffect } from "react";
import type { Movie } from "../types/movie";

interface MovieContextType {
    favorites: Movie[]
    addToFavorites: (movie: Movie) => void
    removeFromFavorites: (movie: Movie) => void
    isFavorite: (movie: Movie) => boolean
}

const MovieContext = createContext<MovieContextType>({
    favorites: [],
    addToFavorites: () => { },
    removeFromFavorites: () => { },
    isFavorite: () => false
})

export const useMovieContext = () => useContext(MovieContext)

export const MovieContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [favorites, setFavorites] = useState<Movie[]>([])
    useEffect(() => {
        const storedFavorites = localStorage.getItem('favorites')
        if (storedFavorites) {
            setFavorites(JSON.parse(storedFavorites))
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favorites))
    }, [favorites])

    const addToFavorites = (movie: Movie) => {
        setFavorites((prev: Movie[]) => [...prev, movie])
    }

    const removeFromFavorites = (movie: Movie) => {
        setFavorites((prev) => prev.filter((m: Movie) => m.id !== movie.id))
    }

    const isFavorite = (movie: Movie) => {
        return favorites.some((m: Movie) => m.id === movie.id)
    }

    const value = {
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite
    }

    return (
        <MovieContext.Provider value={value}>
            {children}
        </MovieContext.Provider>
    )
}

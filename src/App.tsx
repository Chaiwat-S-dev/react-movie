import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Favorites from './pages/Favorites'
import MovieDetail from './pages/MovieDetail'
import Trending from './pages/Trending'
import NavBar from './components/NavBar'
import { MovieContextProvider } from './contexts/MovieContext'
import './css/App.css'

function App() {

  return (
    <MovieContextProvider>
      <NavBar />
      <main className='main-content'>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/movies/:id" element={<MovieDetail />} />
        </Routes>
      </main>
    </MovieContextProvider>
  )
}

export default App

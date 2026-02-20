const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlNWYzZTRhYjZmMTMyZTA5NTVlYWNjYzU2NDBmMGM3YyIsIm5iZiI6MTc2NzA2ODQ0OS4xNjYwMDAxLCJzdWIiOiI2OTUzNTMyMTFjMzMwMGVmZmNjMzgxZjkiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.ikwpRyAhlWel4Egmd5NFATW3C0jlN0aIPfmp-TPQmEw'
const BASE_URL = 'https://api.themoviedb.org/3'

export const getPopularMovies = async () => {
    const response = await fetch(`${BASE_URL}/movie/popular`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        }
    })
    const data = await response.json()
    return data.results
}

export const searchMovies = async (query: string) => {
    const response = await fetch(`${BASE_URL}/search/movie?query=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        }
    })
    const data = await response.json()
    return data.results
}
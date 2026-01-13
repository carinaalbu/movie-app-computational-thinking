import { useState, useEffect } from "react";
import "./App.css";
import ReviewModal from "./components/ReviewModal";
import ReviewsDisplay from "./components/ReviewsDisplay";
import AddMovieModal from "./components/AddMovieModal";
import MovieCard from "./components/MovieCard";
import ControlsSection from "./components/ControlsSection";
import TrailerModal from "./components/TrailerModal";

const API_BASE_URL = "http://localhost:5000/api";

function App() {
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [sortBy, setSortBy] = useState(""); // Format: "year" or "rating"
  const [sortOrder, setSortOrder] = useState("desc"); // "asc" or "desc"
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieForReviews, setMovieForReviews] = useState(null);
  const [movieForTrailer, setMovieForTrailer] = useState(null);
  const [showAddMovie, setShowAddMovie] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch movies from API
  const fetchMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (selectedGenre) params.append("genre", selectedGenre);
      if (sortBy) {
        params.append("sort_by", sortBy);
        params.append("sort_order", sortOrder);
      }

      const response = await fetch(
        `${API_BASE_URL}/movies?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setMovies(data);
    } catch (error) {
      console.error("Error fetching movies:", error);
      setError(
        `Failed to fetch movies: ${error.message}. Make sure the Flask backend is running on http://localhost:5000`
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch movies on component mount and when filters change
  useEffect(() => {
    fetchMovies();
  }, [searchQuery, selectedGenre, sortBy, sortOrder]);

  // Handle opening review modal
  const handleLeaveReview = (movie) => {
    setSelectedMovie(movie);
  };

  // Handle closing review modal
  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  // Handle opening reviews display
  const handleViewReviews = (movie) => {
    setMovieForReviews(movie);
  };

  // Handle closing reviews display
  const handleCloseReviews = () => {
    setMovieForReviews(null);
  };

  // Handle review submission (refresh movies)
  const handleReviewSubmitted = () => {
    fetchMovies();
    // Close reviews if open, so they refresh next time
    setMovieForReviews(null);
  };

  // Handle movie added (refresh movies)
  const handleMovieAdded = () => {
    fetchMovies();
  };

  // Handle opening trailer modal
  const handleTrailerClick = (movie) => {
    setMovieForTrailer(movie);
  };

  // Handle closing trailer modal
  const handleCloseTrailer = () => {
    setMovieForTrailer(null);
  };

  // Handle trailer updated (refresh movies)
  const handleTrailerUpdated = () => {
    fetchMovies();
  };

  // Handle movie deletion
  const handleDeleteMovie = async (movieId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this movie? This action cannot be undone."
      )
    ) {
      try {
        const response = await fetch(`${API_BASE_URL}/movies/${movieId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          fetchMovies(); // Refresh the movie list
        } else {
          const errorData = await response.json();
          alert(
            `Failed to delete movie: ${errorData.error || "Unknown error"}`
          );
        }
      } catch (error) {
        console.error("Error deleting movie:", error);
        alert("Failed to delete movie. Please try again.");
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Movie Library Manager</h1>
        <button
          className="add-movie-button"
          onClick={() => setShowAddMovie(true)}
        >
          + Add New Movie
        </button>
      </header>

      <ControlsSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={(field, order) => {
          setSortBy(field);
          setSortOrder(order);
        }}
      />

      <div className="movies-grid">
        {loading ? (
          <p className="no-movies">Loading movies...</p>
        ) : error ? (
          <p className="no-movies error-message">{error}</p>
        ) : movies.length === 0 ? (
          <p className="no-movies">No movies found</p>
        ) : (
          movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onLeaveReview={handleLeaveReview}
              onViewReviews={handleViewReviews}
              onTrailerClick={handleTrailerClick}
              onDeleteMovie={handleDeleteMovie}
            />
          ))
        )}
      </div>

      {selectedMovie && (
        <ReviewModal
          movie={selectedMovie}
          onClose={handleCloseModal}
          onReviewSubmitted={handleReviewSubmitted}
        />
      )}

      {movieForReviews && (
        <ReviewsDisplay movie={movieForReviews} onClose={handleCloseReviews} />
      )}

      {showAddMovie && (
        <AddMovieModal
          onClose={() => setShowAddMovie(false)}
          onMovieAdded={handleMovieAdded}
        />
      )}

      {movieForTrailer && (
        <TrailerModal
          movie={movieForTrailer}
          onClose={handleCloseTrailer}
          onTrailerUpdated={handleTrailerUpdated}
        />
      )}
    </div>
  );
}

export default App;

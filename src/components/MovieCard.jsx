function MovieCard({ movie, onLeaveReview, onViewReviews, onTrailerClick, onDeleteMovie }) {
  const handleReviewClick = () => {
    if (onLeaveReview) {
      onLeaveReview(movie);
    }
  };

  const handleViewReviewsClick = () => {
    if (onViewReviews) {
      onViewReviews(movie);
    }
  };

  const handleTrailerClick = () => {
    if (onTrailerClick) {
      onTrailerClick(movie);
    }
  };

  const handleWatchTrailer = (e) => {
    e.stopPropagation();
    if (movie.trailer_url) {
      window.open(movie.trailer_url, "_blank");
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDeleteMovie) {
      onDeleteMovie(movie.id);
    }
  };

  const reviewCount = movie.reviews?.length || 0;
  const hasTrailer = movie.trailer_url && movie.trailer_url.trim() !== "";

  return (
    <div className="movie-card">
      <h3>{movie.title}</h3>
      <div className="movie-info">
        <p>
          <strong>Year:</strong> {movie.year}
        </p>
        <p>
          <strong>Genre:</strong> {movie.genre}
        </p>
        <p>
          <strong>Rating:</strong>{" "}
          {movie.average_rating?.toFixed(1) ||
            movie.initial_rating?.toFixed(1) ||
            "N/A"}
        </p>
        <p>
          <strong>Reviews:</strong> {reviewCount}
        </p>
      </div>
      <p className="movie-description">{movie.description}</p>
      <div className="movie-card-actions">
        {hasTrailer ? (
          <>
            <button
              className="watch-trailer-button"
              onClick={handleWatchTrailer}
            >
              ▶ Watch Trailer
            </button>
            <button
              className="edit-trailer-button"
              onClick={handleTrailerClick}
            >
              Edit Trailer
            </button>
          </>
        ) : (
          <button
            className="add-trailer-button"
            onClick={handleTrailerClick}
          >
            + Add Trailer
          </button>
        )}
        <button className="review-button" onClick={handleReviewClick}>
          Leave Review
        </button>
        <button
          className="view-reviews-button"
          onClick={handleViewReviewsClick}
        >
          View Reviews ({reviewCount})
        </button>
        <button
          className="delete-movie-button"
          onClick={handleDeleteClick}
        >
          🗑️ Delete Movie
        </button>
      </div>
    </div>
  );
}

export default MovieCard;

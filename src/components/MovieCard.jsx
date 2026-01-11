function MovieCard({ movie, onLeaveReview, onViewReviews }) {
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

  const reviewCount = movie.reviews?.length || 0;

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
        <button className="review-button" onClick={handleReviewClick}>
          Leave Review
        </button>
        <button
          className="view-reviews-button"
          onClick={handleViewReviewsClick}
        >
          View Reviews ({reviewCount})
        </button>
      </div>
    </div>
  );
}

export default MovieCard;

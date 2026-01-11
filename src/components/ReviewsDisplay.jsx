function ReviewsDisplay({ movie, onClose }) {
  const reviews = movie.reviews || [];
  const hasReviews = reviews.length > 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content reviews-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Reviews for: {movie.title}</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="reviews-container">
          {!hasReviews ? (
            <p className="no-reviews">No reviews yet. Be the first to review this movie!</p>
          ) : (
            <div className="reviews-list">
              {reviews.map((review) => (
                <div key={review.id} className="review-item">
                  <div className="review-header">
                    <strong className="review-user">{review.user_name}</strong>
                    <span className="review-rating">
                      {Array.from({ length: review.rating }, (_, i) => (
                        <span key={i} className="star">★</span>
                      ))}
                      <span className="rating-number">({review.rating}/10)</span>
                    </span>
                  </div>
                  {review.comment && (
                    <p className="review-comment">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="cancel-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReviewsDisplay;


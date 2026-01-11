import { useState, useEffect } from "react";

const API_BASE_URL = "http://localhost:5000/api";

function ReviewModal({ movie, onClose, onReviewSubmitted }) {
  const [reviewForm, setReviewForm] = useState({
    user_name: "",
    rating: 1,
    comment: "",
  });

  // Reset form when movie changes
  useEffect(() => {
    setReviewForm({ user_name: "", rating: 1, comment: "" });
  }, [movie]);

  // Handle review submission
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!movie) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          movie_id: movie.id,
          user_name: reviewForm.user_name,
          rating: parseInt(reviewForm.rating),
          comment: reviewForm.comment,
        }),
      });

      if (response.ok) {
        // Reset form and close modal
        setReviewForm({ user_name: "", rating: 1, comment: "" });
        onClose();
        // Notify parent to refresh movie list
        if (onReviewSubmitted) {
          onReviewSubmitted();
        }
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Failed to submit review"}`);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to submit review");
    }
  };

  if (!movie) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Leave a Review: {movie.title}</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleReviewSubmit}>
          <div className="form-group">
            <label htmlFor="user_name">Your Name:</label>
            <input
              id="user_name"
              type="text"
              required
              value={reviewForm.user_name}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, user_name: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="rating">Rating (1-10):</label>
            <input
              id="rating"
              type="number"
              min="1"
              max="10"
              required
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, rating: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="comment">Comment:</label>
            <textarea
              id="comment"
              rows="4"
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, comment: e.target.value })
              }
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="submit-button">
              Submit Review
            </button>
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;

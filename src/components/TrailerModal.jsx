import { useState } from "react";

const API_BASE_URL = "http://localhost:5000/api";

function TrailerModal({ movie, onClose, onTrailerUpdated }) {
  const [trailerUrl, setTrailerUrl] = useState(movie.trailer_url || "");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/movies/${movie.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trailer_url: trailerUrl.trim(),
        }),
      });

      if (response.ok) {
        onClose();
        if (onTrailerUpdated) {
          onTrailerUpdated();
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to update trailer");
      }
    } catch (error) {
      console.error("Error updating trailer:", error);
      setError("Failed to update trailer. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWatchTrailer = () => {
    if (movie.trailer_url) {
      // Open trailer in new tab
      window.open(movie.trailer_url, "_blank");
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Trailer for: {movie.title}</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div
              className="form-error"
              style={{
                color: "#d32f2f",
                marginBottom: "15px",
                padding: "10px",
                background: "#ffebee",
                borderRadius: "5px",
              }}
            >
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="trailer_url">Trailer URL:</label>
            <input
              id="trailer_url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={trailerUrl}
              onChange={(e) => {
                setTrailerUrl(e.target.value);
                setError(null);
              }}
            />
            <small
              style={{
                color: "#666",
                fontSize: "12px",
                marginTop: "5px",
                display: "block",
              }}
            >
              Enter a YouTube link or any video URL
            </small>
          </div>

          {movie.trailer_url && (
            <div style={{ marginBottom: "20px" }}>
              <p
                style={{
                  marginBottom: "10px",
                  fontWeight: "600",
                  color: "#333",
                }}
              >
                Current Trailer:
              </p>
              <button
                type="button"
                className="watch-trailer-button"
                onClick={handleWatchTrailer}
                style={{
                  padding: "10px 20px",
                  background: "#48bb78",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600",
                  width: "100%",
                }}
              >
                ▶ Watch Trailer
              </button>
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="submit-button"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : movie.trailer_url
                ? "Update Trailer"
                : "Add Trailer"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cancel-button"
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TrailerModal;

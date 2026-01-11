import { useState } from "react";

const API_BASE_URL = "http://localhost:5000/api";

function AddMovieModal({ onClose, onMovieAdded }) {
  const [movieForm, setMovieForm] = useState({
    title: "",
    genre: "",
    year: new Date().getFullYear(),
    initial_rating: 5.0,
    description: "",
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const genres = ["Action", "Sci-Fi", "Drama", "Comedy", "Horror"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/movies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: movieForm.title,
          genre: movieForm.genre,
          year: parseInt(movieForm.year),
          initial_rating: parseFloat(movieForm.initial_rating),
          description: movieForm.description,
        }),
      });

      if (response.ok) {
        // Reset form and close modal
        setMovieForm({
          title: "",
          genre: "",
          year: new Date().getFullYear(),
          initial_rating: 5.0,
          description: "",
        });
        onClose();
        // Notify parent to refresh movie list
        if (onMovieAdded) {
          onMovieAdded();
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to add movie");
      }
    } catch (error) {
      console.error("Error adding movie:", error);
      setError("Failed to add movie. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setMovieForm({ ...movieForm, [field]: value });
    setError(null);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Movie</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="form-error" style={{ color: "#d32f2f", marginBottom: "15px", padding: "10px", background: "#ffebee", borderRadius: "5px" }}>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="title">Title: *</label>
            <input
              id="title"
              type="text"
              required
              value={movieForm.title}
              onChange={(e) => handleChange("title", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="genre">Genre: *</label>
            <select
              id="genre"
              required
              value={movieForm.genre}
              onChange={(e) => handleChange("genre", e.target.value)}
            >
              <option value="">Select a genre</option>
              {genres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="year">Year: *</label>
            <input
              id="year"
              type="number"
              min="1888"
              max="2100"
              required
              value={movieForm.year}
              onChange={(e) => handleChange("year", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="initial_rating">Initial Rating (0-10): *</label>
            <input
              id="initial_rating"
              type="number"
              min="0"
              max="10"
              step="0.1"
              required
              value={movieForm.initial_rating}
              onChange={(e) => handleChange("initial_rating", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description: *</label>
            <textarea
              id="description"
              rows="4"
              required
              value={movieForm.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-button" disabled={submitting}>
              {submitting ? "Adding..." : "Add Movie"}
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

export default AddMovieModal;


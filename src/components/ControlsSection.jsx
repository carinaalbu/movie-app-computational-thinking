function ControlsSection({
  searchQuery,
  onSearchChange,
  selectedGenre,
  onGenreChange,
  sortBy,
  sortOrder,
  onSortChange,
}) {
  const genres = ["Action", "Sci-Fi", "Drama", "Comedy", "Horror"];

  const handleSortClick = (sortType) => {
    // Cycle through: none -> ascending -> descending -> none
    if (sortBy !== sortType) {
      // Start with ascending
      onSortChange(sortType, "asc");
    } else if (sortOrder === "asc") {
      // Switch to descending
      onSortChange(sortType, "desc");
    } else {
      // Clear sort
      onSortChange("", "desc");
    }
  };

  const getSortButtonText = (sortType) => {
    if (sortBy !== sortType) {
      return `Sort by ${sortType === "year" ? "Year" : "Rating"}`;
    }
    const arrow = sortOrder === "asc" ? " ↑" : " ↓";
    return `Sort by ${sortType === "year" ? "Year" : "Rating"}${arrow}`;
  };

  return (
    <div className="controls-section">
      <div className="control-group">
        <label htmlFor="search">Search:</label>
        <input
          id="search"
          type="text"
          placeholder="Search movies..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="control-group">
        <label htmlFor="genre">Filter by Genre:</label>
        <select
          id="genre"
          value={selectedGenre}
          onChange={(e) => onGenreChange(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label>Sort:</label>
        <div className="sort-buttons">
          <button
            onClick={() => handleSortClick("year")}
            className={sortBy === "year" ? "active" : ""}
            title={
              sortBy === "year"
                ? sortOrder === "asc"
                  ? "Click to sort descending"
                  : "Click to clear sort"
                : "Click to sort ascending"
            }
          >
            {getSortButtonText("year")}
          </button>
          <button
            onClick={() => handleSortClick("rating")}
            className={sortBy === "rating" ? "active" : ""}
            title={
              sortBy === "rating"
                ? sortOrder === "asc"
                  ? "Click to sort descending"
                  : "Click to clear sort"
                : "Click to sort ascending"
            }
          >
            {getSortButtonText("rating")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ControlsSection;

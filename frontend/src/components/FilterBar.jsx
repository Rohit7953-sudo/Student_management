const FilterBar = ({
  filters,
  departments = [],
  onFilterChange,
  onReset,
  loading,
}) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange(name, value);
  };

  return (
    <div className="filter-card">
      <div className="filter-grid">
        <div className="filter-field">
          <label htmlFor="filter-search">Search Name / Email</label>
          <input
            id="filter-search"
            name="search"
            type="text"
            className="form-control"
            placeholder="Search by name or email..."
            value={filters.search}
            onChange={handleChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-city">City</label>
          <input
            id="filter-city"
            name="city"
            type="text"
            className="form-control"
            placeholder="Filter by city..."
            value={filters.city}
            onChange={handleChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-department">Department</label>
          <select
            id="filter-department"
            name="department"
            className="form-control"
            value={filters.department}
            onChange={handleChange}
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-minMarks">Marks Greater Than</label>
          <input
            id="filter-minMarks"
            name="minMarks"
            type="number"
            min="0"
            className="form-control"
            placeholder="e.g. 75"
            value={filters.minMarks}
            onChange={handleChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-minAge">Min Age</label>
          <input
            id="filter-minAge"
            name="minAge"
            type="number"
            min="1"
            max="120"
            className="form-control"
            placeholder="Min"
            value={filters.minAge}
            onChange={handleChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-maxAge">Max Age</label>
          <input
            id="filter-maxAge"
            name="maxAge"
            type="number"
            min="1"
            max="120"
            className="form-control"
            placeholder="Max"
            value={filters.maxAge}
            onChange={handleChange}
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-sort">Sort by Marks</label>
          <select
            id="filter-sort"
            name="sort"
            className="form-control"
            value={filters.sort}
            onChange={handleChange}
          >
            <option value="">Newest First</option>
            <option value="marks_asc">Marks: Ascending</option>
            <option value="marks_desc">Marks: Descending</option>
          </select>
        </div>

        <div className="filter-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
            disabled={loading}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;

import type { FormEvent } from 'react';

interface SearchFormProps {
  initialSearch: string;
  onSearch: (query: string) => void;
  onClear: () => void;
}

export function SearchForm({ initialSearch, onSearch, onClear }: SearchFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawValue = formData.get('search');
    const nextSearch = typeof rawValue === 'string' ? rawValue.trim() : '';
    onSearch(nextSearch);
  };

  return (
    <search>
      <form key={initialSearch} className="search-form" onSubmit={handleSubmit}>
        <label htmlFor="character-search" className="sr-only">
          Search characters
        </label>
        <input
          id="character-search"
          name="search"
          type="search"
          defaultValue={initialSearch}
          placeholder="Search characters by name..."
          className="search-input"
        />
        <button type="submit" className="button-primary">
          Search
        </button>
        {initialSearch && (
          <button type="button" className="button-secondary" onClick={onClear}>
            Clear
          </button>
        )}
      </form>
    </search>
  );
}

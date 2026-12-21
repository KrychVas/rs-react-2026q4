import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('submits trimmed search text', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchForm initialSearch="" onSearch={onSearch} onClear={vi.fn()} />);

    const input = screen.getByRole('searchbox', { name: /search characters/iu });
    await user.type(input, '  Morty  ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('Morty');
    expect(screen.queryByRole('button', { name: /clear/iu })).not.toBeInTheDocument();
  });

  it('shows Clear button when initialSearch is set and calls onClear', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<SearchForm initialSearch="Rick" onSearch={vi.fn()} onClear={onClear} />);

    const clearButton = screen.getByRole('button', { name: /clear/iu });
    await user.click(clearButton);

    expect(onClear).toHaveBeenCalledOnce();
  });
});

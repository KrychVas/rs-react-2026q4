import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('returns null when totalPages is 0', () => {
    const { container } = render(
      <Pagination page={1} totalPages={0} disabled={false} onPageChange={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('disables Previous on first page and calls onPageChange on Next', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={3} disabled={false} onPageChange={onPageChange} />);

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();

    const nextButton = screen.getByRole('button', { name: /next/iu });
    expect(nextButton).toBeEnabled();
    await user.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('disables Next on last page and calls onPageChange on Previous', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={3} totalPages={3} disabled={false} onPageChange={onPageChange} />);

    expect(screen.getByRole('button', { name: /next/iu })).toBeDisabled();

    const prevButton = screen.getByRole('button', { name: /previous/iu });
    await user.click(prevButton);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});

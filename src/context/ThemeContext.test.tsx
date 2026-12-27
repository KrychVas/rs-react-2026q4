import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { THEME_STORAGE_KEY, ThemeProvider, useTheme } from './ThemeContext.tsx';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span>Current theme: {theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle
      </button>
    </div>
  );
}

function resetTheme() {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
}

describe('ThemeContext toggling and persistence', () => {
  beforeEach(resetTheme);

  it('defaults to light, toggles to dark, and syncs html dataset and localStorage', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(screen.getByText('Current theme: light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));

    expect(screen.getByText('Current theme: dark')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('restores saved dark theme and falls back to light on invalid storage value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { unmount } = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(screen.getByText('Current theme: dark')).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon-invalid');
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(screen.getByText('Current theme: light')).toBeInTheDocument();
  });
});

describe('ThemeContext guard', () => {
  it('throws when useTheme is called outside ThemeProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {
      // Silence expected React error boundary log
    });
    expect(() => render(<ThemeProbe />)).toThrow('useTheme must be used within a ThemeProvider');
    consoleErrorSpy.mockRestore();
  });
});

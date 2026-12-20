import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const parseString = (raw: unknown): string | undefined =>
  typeof raw === 'string' ? raw : undefined;

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initialValue on missing or invalid JSON', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'fallback', parseString));
    expect(result.current[0]).toBe('fallback');

    window.localStorage.setItem('bad-json', '{broken');
    const { result: badResult } = renderHook(() =>
      useLocalStorage('bad-json', 'fallback', parseString),
    );
    expect(badResult.current[0]).toBe('fallback');
  });

  it('reads valid value and persists updates', () => {
    window.localStorage.setItem('city', JSON.stringify('Kyiv'));
    const { result } = renderHook(() => useLocalStorage('city', 'Berlin', parseString));
    expect(result.current[0]).toBe('Kyiv');

    act(() => {
      result.current[1]('Lviv');
    });
    expect(result.current[0]).toBe('Lviv');
    expect(JSON.parse(window.localStorage.getItem('city') ?? 'null')).toBe('Lviv');
  });
});

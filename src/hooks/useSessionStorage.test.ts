import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useSessionStorage } from './useSessionStorage';

describe('useSessionStorage', () => {
  it('returns initialValue when key is missing without writing to sessionStorage', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    const { result } = renderHook(() =>
      useSessionStorage('hls:test:mood', 'calm'),
    );

    expect(result.current[0]).toBe('calm');
    expect(window.sessionStorage.getItem('hls:test:mood')).toBeNull();
    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('initializes from existing sessionStorage data', () => {
    window.sessionStorage.setItem(
      'hls:test:quotes',
      JSON.stringify(['q-1', 'q-2']),
    );

    const { result } = renderHook(() =>
      useSessionStorage<string[]>('hls:test:quotes', []),
    );

    expect(result.current[0]).toEqual(['q-1', 'q-2']);
  });

  it('recovers gracefully from malformed JSON in sessionStorage', () => {
    window.sessionStorage.setItem('hls:test:broken', '{not-valid-json');

    const { result } = renderHook(() =>
      useSessionStorage('hls:test:broken', { fallback: true }),
    );

    expect(result.current[0]).toEqual({ fallback: true });
  });

  it('updates React state, synchronizes to sessionStorage, and avoids redundant writes', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    const { result } = renderHook(() =>
      useSessionStorage('hls:test:draft', 'initial'),
    );

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
    expect(window.sessionStorage.getItem('hls:test:draft')).toBe('"updated"');
    expect(setItemSpy).toHaveBeenCalledTimes(1);

    // Setting the same serialized value again should not write to sessionStorage
    act(() => {
      result.current[1]('updated');
    });

    expect(setItemSpy).toHaveBeenCalledTimes(1);
  });

  it('supports functional updaters sequentially within the same act', () => {
    const { result } = renderHook(() =>
      useSessionStorage<string[]>('hls:test:list', []),
    );

    act(() => {
      result.current[1]((prev) => [...prev, 'one']);
      result.current[1]((prev) => [...prev, 'two']);
    });

    expect(result.current[0]).toEqual(['one', 'two']);
    expect(window.sessionStorage.getItem('hls:test:list')).toBe(
      JSON.stringify(['one', 'two']),
    );
  });

  it('supports clearing an individual key back to initialValue', () => {
    window.sessionStorage.setItem('hls:test:note', '"keep me"');

    const { result } = renderHook(() =>
      useSessionStorage('hls:test:note', ''),
    );
    expect(result.current[0]).toBe('keep me');

    act(() => {
      result.current[2]();
    });

    expect(result.current[0]).toBe('');
    expect(window.sessionStorage.getItem('hls:test:note')).toBeNull();
  });

  it('re-reads cleanly when switching keys without leaking prior user state', () => {
    window.sessionStorage.setItem('hls:nazneen:mood', '"missing-you"');
    window.sessionStorage.setItem('hls:habeeb:mood', '"grateful"');

    const { result, rerender } = renderHook(
      ({ storageKey }: { storageKey: string | null }) =>
        useSessionStorage(storageKey, 'calm'),
      { initialProps: { storageKey: 'hls:nazneen:mood' as string | null } },
    );

    expect(result.current[0]).toBe('missing-you');

    rerender({ storageKey: 'hls:habeeb:mood' });
    expect(result.current[0]).toBe('grateful');
    expect(window.sessionStorage.getItem('hls:nazneen:mood')).toBe(
      '"missing-you"',
    );
  });

  it('does not throw during server-side rendering when window is unavailable', () => {
    function ServerSafeProbe() {
      const [val] = useSessionStorage('hls:ssr:key', 'safe-default');
      return createElement('span', null, val);
    }

    vi.stubGlobal('window', undefined);
    const html = renderToString(createElement(ServerSafeProbe));
    expect(html).toContain('safe-default');
  });
});

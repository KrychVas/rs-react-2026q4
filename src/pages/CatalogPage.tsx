import {
  Outlet,
  redirect,
  useLoaderData,
  useLocation,
  useNavigation,
  useParams,
  useSearchParams,
  type LoaderFunctionArgs,
} from 'react-router';
import { fetchCharacters } from '../api/characters';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import type { CharactersResponse } from '../types/character';

export interface CatalogLoaderData {
  data: CharactersResponse;
  page: number;
  search: string;
}

export async function catalogLoader({
  request,
}: LoaderFunctionArgs): Promise<CatalogLoaderData | Response> {
  const url = new URL(request.url);
  const rawPage = url.searchParams.get('page');
  const parsedPage = rawPage !== null && /^\d+$/u.test(rawPage) ? Number(rawPage) : Number.NaN;

  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    url.searchParams.set('page', '1');
    return redirect(`${url.pathname}?${url.searchParams.toString()}`);
  }

  const search = url.searchParams.get('search') ?? '';
  const data = await fetchCharacters({
    page: parsedPage,
    search,
    signal: request.signal,
  });

  return { data, page: parsedPage, search };
}

function buildCatalogParams(currentSearch: string, updates: { page: number; search?: string }) {
  const nextParams = new URLSearchParams(currentSearch);
  nextParams.set('page', String(updates.page));
  if (updates.search !== undefined) {
    if (updates.search) {
      nextParams.set('search', updates.search);
    } else {
      nextParams.delete('search');
    }
  }
  return nextParams;
}

export function CatalogPage() {
  const { data, page, search } = useLoaderData<CatalogLoaderData>();
  const [, setSearchParams] = useSearchParams();
  const { search: locationSearch } = useLocation();
  const { state, location: nextLocation } = useNavigation();
  const { id: selectedId } = useParams();

  const isLoading = state === 'loading';
  const isDetailLoading = isLoading && Boolean(nextLocation?.pathname.startsWith('/character/'));
  const isListLoading = isLoading && !isDetailLoading;

  const updateParams = (updates: { page: number; search?: string }) => {
    setSearchParams(buildCatalogParams(locationSearch, updates));
  };

  return (
    <section className="catalog-layout">
      <div className="catalog-list-pane">
        <h1>Character Catalog</h1>
        <SearchForm
          initialSearch={search}
          onSearch={(nextSearch) => updateParams({ page: 1, search: nextSearch })}
          onClear={() => setSearchParams({ page: '1' })}
        />
        {isListLoading && <output className="status-message">Loading characters...</output>}
        <CharacterList
          characters={data.results}
          selectedId={selectedId}
          locationSearch={locationSearch}
        />
        <Pagination
          page={page}
          totalPages={data.info.pages}
          disabled={isListLoading}
          onPageChange={(nextPage) => updateParams({ page: nextPage })}
        />
      </div>
      {isDetailLoading ? (
        <aside className="detail-pane" aria-label="Character details loading">
          <output className="status-message">Loading character details...</output>
        </aside>
      ) : (
        <Outlet />
      )}
    </section>
  );
}

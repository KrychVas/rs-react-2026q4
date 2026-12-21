import { Link, useLoaderData, useLocation, type LoaderFunctionArgs } from 'react-router';
import { fetchCharacterById } from '../api/characters';
import type { Character } from '../types/character';

export function characterDetailLoader({ params, request }: LoaderFunctionArgs): Promise<Character> {
  if (!params.id || !/^\d+$/u.test(params.id)) {
    throw new Response('Character not found', {
      status: 404,
      statusText: 'Not Found',
    });
  }

  return fetchCharacterById(params.id, request.signal);
}

export function CharacterDetailPage() {
  const character = useLoaderData<Character>();
  const { search } = useLocation();

  return (
    <aside className="detail-pane" aria-label="Character details">
      <div className="detail-header">
        <h2>{character.name}</h2>
        <Link to={`/${search}`} className="button-link">
          Close
        </Link>
      </div>
      <img
        src={character.image}
        alt={character.name}
        className="detail-image"
        width={300}
        height={300}
      />
      <dl className="detail-list">
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
        <dt>Episodes</dt>
        <dd>{character.episode.length}</dd>
      </dl>
    </aside>
  );
}

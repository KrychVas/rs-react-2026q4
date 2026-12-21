import { Link } from 'react-router';
import type { Character } from '../types/character';

interface CharacterListProps {
  characters: Character[];
  selectedId?: string;
  locationSearch: string;
}

export function CharacterList({ characters, selectedId, locationSearch }: CharacterListProps) {
  if (characters.length === 0) {
    return <p className="status-message">No characters found.</p>;
  }

  return (
    <ul className="character-grid">
      {characters.map((character) => {
        const isSelected = selectedId === String(character.id);
        return (
          <li
            key={character.id}
            className={isSelected ? 'character-card selected' : 'character-card'}
          >
            <Link
              to={`/character/${character.id}${locationSearch}`}
              className="character-card-link"
            >
              <img
                src={character.image}
                alt={character.name}
                className="character-avatar"
                width={80}
                height={80}
              />
              <div className="character-card-body">
                <h2 className="character-name">{character.name}</h2>
                <p className="character-meta">
                  {character.status} · {character.species}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

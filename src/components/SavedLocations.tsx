import { formatTemperature } from '../lib/temperature';
import { describeWeather } from '../lib/weatherCodes';
import type { SavedLocation, Units } from '../types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onUnitsChange: (id: string, units: Units) => void;
}

interface SavedLocationItemProps {
  loc: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onUnitsChange: (id: string, units: Units) => void;
}

function SavedLocationItem({ loc, onRefetch, onRemove, onUnitsChange }: SavedLocationItemProps) {
  const isLoading = loc.status === 'loading';

  return (
    <li>
      <div>
        <strong>{loc.name}</strong>
        <label>
          <span>Units</span>
          <select
            value={loc.units}
            onChange={(event) => {
              const next = event.target.value;
              if (next === 'metric' || next === 'imperial') {
                onUnitsChange(loc.id, next);
              }
            }}
          >
            <option value="metric">°C</option>
            <option value="imperial">°F</option>
          </select>
        </label>
      </div>

      {isLoading && <output>Refreshing weather...</output>}
      {loc.status === 'error' && <p role="alert">{loc.error ?? 'Failed to load'}</p>}
      {loc.weather !== undefined && (
        <p>
          {formatTemperature(loc.weather.tempC, loc.units)} — {describeWeather(loc.weather.code)}
        </p>
      )}

      <div>
        <button type="button" disabled={isLoading} onClick={() => onRefetch(loc.id)}>
          Refetch
        </button>
        <button type="button" onClick={() => onRemove(loc.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}

export function SavedLocations({
  locations,
  onRefetch,
  onRemove,
  onUnitsChange,
}: SavedLocationsProps) {
  return (
    <section aria-label="Saved locations">
      <h2>Saved locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((loc) => (
            <SavedLocationItem
              key={loc.id}
              loc={loc}
              onRefetch={onRefetch}
              onRemove={onRemove}
              onUnitsChange={onUnitsChange}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

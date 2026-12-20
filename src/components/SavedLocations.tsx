import { formatTemperature } from '../lib/temperature';
import { describeWeather } from '../lib/weatherCodes';
import type { SavedLocation, Units } from '../types';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
  onUnitsChange: (id: string, units: Units) => void;
}

interface LocationUnitsSelectProps {
  id: string;
  units: Units;
  onUnitsChange: (id: string, units: Units) => void;
}

function LocationUnitsSelect({ id, units, onUnitsChange }: LocationUnitsSelectProps) {
  return (
    <label className={styles.unitsLabel}>
      <span>Units</span>
      <select
        className={styles.select}
        value={units}
        onChange={(event) => {
          const next = event.target.value;
          if (next === 'metric' || next === 'imperial') onUnitsChange(id, next);
        }}
      >
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>
    </label>
  );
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
    <li className={styles.card}>
      <div className={styles.top}>
        <strong className={styles.cityName}>{loc.name}</strong>
        <LocationUnitsSelect id={loc.id} units={loc.units} onUnitsChange={onUnitsChange} />
      </div>

      {isLoading && <output className={styles.status}>Refreshing weather...</output>}
      {loc.status === 'error' && (
        <p role="alert" className={styles.error}>
          {loc.error ?? 'Failed to load'}
        </p>
      )}
      {loc.weather !== undefined && (
        <p className={styles.weather}>
          {formatTemperature(loc.weather.tempC, loc.units)} — {describeWeather(loc.weather.code)}
        </p>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.refetchBtn}
          disabled={isLoading}
          onClick={() => onRefetch(loc.id)}
        >
          Refetch
        </button>
        <button type="button" className={styles.removeBtn} onClick={() => onRemove(loc.id)}>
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
    <section aria-label="Saved locations" className={styles.section}>
      <h2 className={styles.heading}>Saved locations</h2>
      {locations.length === 0 ? (
        <p className={styles.empty}>No saved locations yet.</p>
      ) : (
        <ul className={styles.list}>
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

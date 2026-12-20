import { useState } from 'react';
import styles from './App.module.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherZone } from './components/WeatherZone';
import { useLocationRefetch } from './hooks/useLocationRefetch';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeather } from './hooks/useWeather';
import { makeLocationId } from './state/savedLocationsReducer';
import type { CurrentWeather, SavedLocation, SearchRequest, SearchResult, Units } from './types';

function RenderBomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Simulated render crash');
  return null;
}

function isResultSaved(result: SearchResult, locations: SavedLocation[]): boolean {
  if (result.status !== 'success') return false;
  const targetId = makeLocationId(result.data.latitude, result.data.longitude);
  return locations.some((loc) => loc.id === targetId);
}

interface AppHeaderProps {
  city: string;
  units: Units;
  onCityChange: (value: string) => void;
  onUnitsChange: (value: Units) => void;
  onSubmit: () => void;
  onSimulateCrash: () => void;
}

function AppHeader(props: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>Weather Dashboard</h1>
        <button type="button" className={styles.crashButton} onClick={props.onSimulateCrash}>
          Simulate crash
        </button>
      </div>
      <SearchBar
        city={props.city}
        units={props.units}
        onCityChange={props.onCityChange}
        onUnitsChange={props.onUnitsChange}
        onSubmit={props.onSubmit}
      />
    </header>
  );
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [simulateCrash, setSimulateCrash] = useState(false);

  const searchResult = useWeather(request);
  const { locations, dispatch, addLocation, removeLocation, setLocationUnits } =
    useSavedLocations();
  useLocationRefetch(locations, dispatch);

  const handleSubmit = () => {
    const trimmed = city.trim();
    if (trimmed !== '') setRequest({ city: trimmed, units });
  };
  const resultUnits = request?.units ?? units;

  return (
    <main className={styles.page}>
      <AppHeader
        city={city}
        units={units}
        onCityChange={setCity}
        onUnitsChange={setUnits}
        onSubmit={handleSubmit}
        onSimulateCrash={() => setSimulateCrash(true)}
      />
      <div className={styles.content}>
        <ErrorBoundary onReset={() => setSimulateCrash(false)}>
          <RenderBomb shouldThrow={simulateCrash} />
          <WeatherZone
            result={searchResult}
            units={resultUnits}
            isSaved={isResultSaved(searchResult, locations)}
            onSave={(weather: CurrentWeather) => addLocation(weather, resultUnits)}
          />
          <SavedLocations
            locations={locations}
            onRefetch={(id) => dispatch({ type: 'setLoading', id })}
            onRemove={removeLocation}
            onUnitsChange={setLocationUnits}
          />
        </ErrorBoundary>
      </div>
    </main>
  );
}

export default App;

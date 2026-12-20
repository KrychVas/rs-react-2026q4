import { useState } from 'react';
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
    <main>
      <header>
        <h1>Weather Dashboard</h1>
        <SearchBar
          city={city}
          units={units}
          onCityChange={setCity}
          onUnitsChange={setUnits}
          onSubmit={handleSubmit}
        />
        <button type="button" onClick={() => setSimulateCrash(true)}>
          Simulate crash
        </button>
      </header>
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
    </main>
  );
}

export default App;

import { render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('renders city name, formatted temperature and weather description', () => {
    render(<WeatherCard city="Berlin" units="metric" tempC={21.3} code={3} />);

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText('21 °C')).toBeInTheDocument();
    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });
});

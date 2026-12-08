import { SettingsProvider } from './hooks/useSettings';
import { WeatherDashboard } from './pages/WeatherDashboard';
import './assets/styles.css';

export default function App() {
  return (
    <SettingsProvider>
      <WeatherDashboard />
    </SettingsProvider>
  );
}

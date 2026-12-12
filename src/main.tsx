import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

registerSW({
  immediate: true,
  onNeedReload() {
    // Next navigation fetches fresh HTML via NetworkFirst without disrupting active playback
  },
});

createRoot(document.getElementById('root')!).render(<App />);

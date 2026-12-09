import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

/* StrictMode volontairement absent : le moteur de la scène pilote le DOM directement. */
createRoot(document.getElementById('root')!).render(<App />);

console.info('%cYOON Running — boutique de démonstration réalisée par Mbax Digital · https://mbaxdigital.com · WhatsApp +221 78 578 79 79', 'font-weight:bold');

export const SERVER_URL = process.env.REACT_APP_LIVEKIT_URL || 'wss://mypeegu-ifmli1z4.livekit.cloud';
export const BACKEND = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5050';
export const ROUTES = { HOME: '/', KIOSK: '/kiosk', COUNSELLOR: '/counsellor' };

// MyPeegu brand palette (from dashboard screenshot)
export const C = {
  purple:      '#7B2FBE',
  purpleDeep:  '#5A189A',
  purpleLight: '#9D4EDD',
  purplePale:  '#F0E6FF',
  heroGrad:    'linear-gradient(135deg, #9D4EDD 0%, #7B2FBE 50%, #5A189A 100%)',
  purpleGrad:  'linear-gradient(135deg, #7B2FBE, #5A189A)',
  teal:        '#1ABC9C',
  tealDark:    '#16A085',
  tealGrad:    'linear-gradient(135deg, #1ABC9C, #27AE60)',
  tealPale:    '#E8FBF6',
  blue:        '#4361EE',
  bluePale:    '#EAF0FF',
  blueGrad:    'linear-gradient(135deg, #4361EE, #4CC9F0)',
  orange:      '#F77F00',
  orangePale:  '#FFF4E6',
  orangeGrad:  'linear-gradient(135deg, #F77F00, #FCBF49)',
  bg:          '#F4F6FB',
  white:       '#FFFFFF',
  dark:        '#1A1A2E',
  mid:         '#4A4A68',
  muted:       '#8A8AA0',
  border:      '#E8EAF6',
  danger:      '#E63946',
  dangerGrad:  'linear-gradient(135deg, #E63946, #C1121F)',
};

import './style.css';
import { start } from './kit.js';
import { createGame } from './game.js';

start({ slug: 'tide-drift', sky: '#0b5f86' }, createGame);

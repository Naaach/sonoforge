import '@fontsource-variable/jetbrains-mono/index.css';
import './app.css';
import './ascii.css';
import { iniciarAnalitica } from './lib/analytics';

import { mount } from 'svelte';
import App from './App.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('No se encontró el punto de montaje #app');

iniciarAnalitica();
mount(App, { target });

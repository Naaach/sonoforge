import '@fontsource-variable/bricolage-grotesque/index.css';
import '@fontsource-variable/archivo/index.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './app.css';

import { mount } from 'svelte';
import App from './App.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('No se encontró el punto de montaje #app');

mount(App, { target });

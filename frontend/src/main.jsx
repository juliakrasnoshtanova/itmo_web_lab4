import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { HashRouter } from 'react-router-dom';
import store from './store';
import App from './App';

import 'primeicons/primeicons.css';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import './styles/styles-start.css';
import './styles/styles-main.css';

const mountNode = document.getElementById('root');
if (mountNode) {
    ReactDOM.createRoot(mountNode).render(
        <Provider store={store}>
            <HashRouter>
                <App/>
            </HashRouter>
        </Provider>
    );
}

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import StartPage from './pages/StartPage';
import MainPage from './pages/MainPage';

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<StartPage/>}/>
            <Route path="/main" element={<MainPage/>}/>
        </Routes>
    );
}

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import RSVP from './RSVP';
import Success from './Success';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans">
        <main className="container mx-auto p-4 md:p-8 max-w-3xl">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/rsvp/:slug" element={<RSVP />} />
            <Route path="/success" element={<Success />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

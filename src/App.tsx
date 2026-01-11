import React from 'react';
import BillMaker from './components/BillMaker';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';
import './styles/print.css';

function App() {
  return (
    <div className="App">
      <ErrorBoundary>
        <BillMaker />
      </ErrorBoundary>
    </div>
  );
}

export default App;

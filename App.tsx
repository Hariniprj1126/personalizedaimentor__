
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import CodingPractice from './pages/CodingPractice';
import ProblemDetail from './pages/ProblemDetail';
import AptitudeTest from './pages/AptitudeTest';
import ResumeBuilder from './pages/ResumeBuilder';
import MockInterview from './pages/MockInterview';
import AIMentor from './pages/AIMentor';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex h-screen bg-base-200">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-base-100 p-6 md:p-8">
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/coding" element={<CodingPractice />} />
                  <Route path="/coding/problem/:id" element={<ProblemDetail />} />
                  <Route path="/aptitude" element={<AptitudeTest />} />
                  <Route path="/resume" element={<ResumeBuilder />} />
                  <Route path="/interview" element={<MockInterview />} />
                  <Route path="/mentor" element={<AIMentor />} />
                </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;

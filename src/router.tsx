import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Calculate from './pages/Calculate';
import Me from './pages/Me';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';

export default function AppRouter(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/upload" element={<Upload />} />
      <Route path="/calculate" element={<Calculate />} />
      <Route path="/me" element={<Me />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}

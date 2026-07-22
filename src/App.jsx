import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { DataContext } from './context/DataContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Conferences from './pages/Conferences';
import ConferenceDetail from './pages/ConferenceDetail';
import SchoolDetail from './pages/SchoolDetail';
import Champions from './pages/Champions';
import TitleLeaders from './pages/TitleLeaders';
import ConferenceHistory from './pages/ConferenceHistory';
import PerfectSeasons from './pages/PerfectSeasons';
import RepeatWinners from './pages/RepeatWinners';
import CenturyChampions from './pages/CenturyChampions';
import CoachDetail from './pages/CoachDetail';
import Schools from './pages/Schools';

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/data.json')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load data');
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="loading-screen error">
        <p>Could not load Campus Dynasty data.</p>
        <code>{error}</code>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-screen">
        <div className="loader" />
        <p>Loading Campus Dynasty...</p>
      </div>
    );
  }

  return (
    <DataContext.Provider value={data}>
      <Routes>
        <Route element={<Layout data={data} />}>
          <Route index element={<Home data={data} />} />
          <Route path="conferences" element={<Conferences data={data} />} />
          <Route path="conferences/:slug" element={<ConferenceDetail data={data} />} />
          <Route path="conferences/:slug/history" element={<ConferenceHistory data={data} />} />
          <Route path="schools" element={<Schools data={data} />} />
          <Route path="schools/:slug" element={<SchoolDetail data={data} />} />
          <Route path="schools/:slug/coaches/:coachSlug" element={<CoachDetail data={data} />} />
          <Route path="champions" element={<Champions data={data} />} />
          <Route path="champions/leaders" element={<TitleLeaders data={data} />} />
          <Route path="perfect-seasons" element={<PerfectSeasons data={data} />} />
          <Route path="repeat-winners" element={<RepeatWinners data={data} />} />
          <Route path="century-champions" element={<CenturyChampions data={data} />} />
        </Route>
      </Routes>
    </DataContext.Provider>
  );
}

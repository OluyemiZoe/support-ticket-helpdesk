import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TicketListPage from './pages/TicketListPage';
import TicketDetailsPage from './pages/TicketDetailsPage';

export default function App() {
  return (
      <BrowserRouter>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/40 text-slate-900">
          <header className="bg-white/90 backdrop-blur-md border-b border-indigo-100 sticky top-0 z-10">
            <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg">
                <span className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
                Support Ticket HelpDesk
              </span>
              </Link>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              Logging and Tracking Support Tickets
            </span>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<TicketListPage />} />
              <Route path="/tickets/:id" element={<TicketDetailsPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
  );
}

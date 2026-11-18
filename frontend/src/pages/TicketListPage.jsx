import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Filter, ChevronLeft, ChevronRight, Sparkles, Flame, Clock, CheckCircle2, Layers } from 'lucide-react';
import { ticketApi } from '../api/ticketApi';
import { PriorityBadge, StatusBadge, getPriorityBorder } from '../components/Badges';

export default function TicketListPage() {
    const [ticketsPage, setTicketsPage] = useState({ content: [], totalPages: 0, number: 0, totalElements: 0 });
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('MEDIUM');
    const [creating, setCreating] = useState(false);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await ticketApi.getTickets({ status: statusFilter, priority: priorityFilter, page, size: 8 });
            setTicketsPage(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load tickets. Ensure backend is running on port 8080.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, [statusFilter, priorityFilter, page]);

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;
        try {
            setCreating(true);
            await ticketApi.createTicket({ title, description, priority });
            setTitle('');
            setDescription('');
            setPriority('MEDIUM');
            setShowCreateForm(false);
            setPage(0);
            fetchTickets();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create ticket');
        } finally {
            setCreating(false);
        }
    };

    const openCount = ticketsPage.content.filter((t) => t.status === 'OPEN').length;
    const inProgressCount = ticketsPage.content.filter((t) => t.status === 'IN_PROGRESS').length;
    const resolvedCount = ticketsPage.content.filter((t) => t.status === 'RESOLVED').length;
    const highPriorityCount = ticketsPage.content.filter((t) => t.priority === 'HIGH').length;

    return (
        <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-xs px-3 py-1 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" /> Helpdesk Command Center
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Support Tickets</h1>
                    <p className="text-sm text-indigo-100">
                        Track, assign, and resolve issues in real time ({ticketsPage.totalElements} total tickets)
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="inline-flex items-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 px-5 py-2.5 rounded-xl font-bold shadow-md transition cursor-pointer self-start sm:self-auto"
                >
                    <Plus className="w-5 h-5" /> New Ticket
                </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 p-4 text-white shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase font-semibold text-sky-100">Open (Page)</p>
                        <p className="text-2xl font-extrabold mt-0.5">{openCount}</p>
                    </div>
                    <Layers className="w-8 h-8 text-white/80" />
                </div>
                <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase font-semibold text-amber-100">In Progress</p>
                        <p className="text-2xl font-extrabold mt-0.5">{inProgressCount}</p>
                    </div>
                    <Clock className="w-8 h-8 text-white/80" />
                </div>
                <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase font-semibold text-emerald-100">Resolved</p>
                        <p className="text-2xl font-extrabold mt-0.5">{resolvedCount}</p>
                    </div>
                    <CheckCircle2 className="w-8 h-8 text-white/80" />
                </div>
                <div className="rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 p-4 text-white shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase font-semibold text-rose-100">High Priority</p>
                        <p className="text-2xl font-extrabold mt-0.5">{highPriorityCount}</p>
                    </div>
                    <Flame className="w-8 h-8 text-white/80" />
                </div>
            </div>

            {showCreateForm && (
                <form onSubmit={handleCreateTicket} className="bg-white p-6 rounded-2xl border-2 border-indigo-200 shadow-md space-y-4">
                    <h2 className="text-lg font-bold text-indigo-950">Create New Support Ticket</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Title *</label>
                            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Unable to connect to corporate VPN" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Priority *</label>
                            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                                <option value="LOW">LOW</option>
                                <option value="MEDIUM">MEDIUM</option>
                                <option value="HIGH">HIGH</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Description *</label>
                        <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide detailed steps or error logs..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowCreateForm(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
                        <button type="submit" disabled={creating} className="px-5 py-2 text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-sm cursor-pointer">
                            {creating ? 'Creating...' : 'Submit Ticket'}
                        </button>
                    </div>
                </form>
            )}

            <div className="bg-white p-4 rounded-2xl border border-indigo-100 shadow-xs flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-sm font-bold text-indigo-700">
                    <Filter className="w-4 h-4" /> Filter Tickets:
                </div>
                <select aria-label="Filter by Status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }} className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-1.5 text-sm font-medium text-slate-700">
                    <option value="">All Statuses</option>
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                </select>
                <select aria-label="Filter by Priority" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(0); }} className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-1.5 text-sm font-medium text-slate-700">
                    <option value="">All Priorities</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                </select>
                {(statusFilter || priorityFilter) && (
                    <button onClick={() => { setStatusFilter(''); setPriorityFilter(''); setPage(0); }} className="text-xs font-bold text-pink-600 hover:underline cursor-pointer">
                        Reset Filters
                    </button>
                )}
            </div>

            {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">{error}</div>}

            <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-10 text-center text-indigo-500 font-medium text-sm">Loading tickets...</div>
                ) : ticketsPage.content.length === 0 ? (
                    <div className="p-12 text-center space-y-2">
                        <p className="text-slate-700 font-bold">No tickets found</p>
                        <p className="text-xs text-slate-400">Click "New Ticket" above to create your first support ticket.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100 text-xs uppercase font-bold text-indigo-900">
                                <th className="py-3.5 px-4">ID</th>
                                <th className="py-3.5 px-4">Title</th>
                                <th className="py-3.5 px-4">Priority</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4">Assignee</th>
                                <th className="py-3.5 px-4">Created</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                            {ticketsPage.content.map((ticket) => (
                                <tr key={ticket.id} className={`hover:bg-indigo-50/40 transition ${getPriorityBorder(ticket.priority)}`}>
                                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-indigo-500">#{ticket.id}</td>
                                    <td className="py-3.5 px-4">
                                        <Link to={`/tickets/${ticket.id}`} className="font-bold text-slate-800 hover:text-indigo-600 transition">
                                            {ticket.title}
                                        </Link>
                                    </td>
                                    <td className="py-3.5 px-4"><PriorityBadge priority={ticket.priority} /></td>
                                    <td className="py-3.5 px-4"><StatusBadge status={ticket.status} /></td>
                                    <td className="py-3.5 px-4">
                                        {ticket.assignee ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">@{ticket.assignee}</span>
                                        ) : (
                                            <span className="italic text-xs text-slate-400">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="py-3.5 px-4 text-xs text-slate-500">{new Date(ticket.createdAt).toLocaleString()}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {ticketsPage.totalPages > 1 && (
                    <div className="px-4 py-3 bg-indigo-50/50 border-t border-indigo-100 flex items-center justify-between text-sm">
                        <span className="font-medium text-indigo-900">Page {ticketsPage.number + 1} of {ticketsPage.totalPages}</span>
                        <div className="flex gap-2">
                            <button disabled={ticketsPage.number === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-indigo-200 bg-white font-medium text-indigo-700 disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /> Prev</button>
                            <button disabled={ticketsPage.number + 1 >= ticketsPage.totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-indigo-200 bg-white font-medium text-indigo-700 disabled:opacity-40 cursor-pointer">Next <ChevronRight className="w-4 h-4" /></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}



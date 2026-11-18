import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, UserCheck, MessageSquare, History, AlertCircle, Sparkles } from 'lucide-react';
import { ticketApi } from '../api/ticketApi';
import { PriorityBadge, StatusBadge, getPriorityBorder } from '../components/Badges';

export default function TicketDetailsPage() {
    const { id } = useParams();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');

    const [assigneeInput, setAssigneeInput] = useState('');
    const [commentAuthor, setCommentAuthor] = useState('');
    const [commentText, setCommentText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadTicket = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await ticketApi.getTicketDetails(id);
            setTicket(data);
            setAssigneeInput(data.assignee || '');
        } catch (err) {
            setError(err.response?.data?.message || 'Ticket not found.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTicket();
    }, [id]);
    const handleAssign = async (e) => {
        e.preventDefault();
        if (!assigneeInput.trim()) return;
        try {
            setActionError('');
            setSubmitting(true);
            await ticketApi.assignTicket(id, assigneeInput);
            await loadTicket();
        } catch (err) {
            setActionError(err.response?.data?.message || 'Failed to assign ticket');
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusTransition = async (nextStatus) => {
        try {
            setActionError('');
            setSubmitting(true);
            await ticketApi.updateStatus(id, nextStatus, ticket.assignee || 'Support Agent');
            setTimeout(() => loadTicket(), 350);
        } catch (err) {
            setActionError(err.response?.data?.message || 'Status transition failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentAuthor.trim() || !commentText.trim()) return;
        try {
            setActionError('');
            setSubmitting(true);
            await ticketApi.addComment(id, { author: commentAuthor, text: commentText });
            setCommentText('');
            await loadTicket();
        } catch (err) {
            setActionError(err.response?.data?.message || 'Failed to post comment');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-indigo-500 font-medium">Loading ticket details...</div>;
    if (error) return (
        <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:underline">
                <ArrowLeft className="w-4 h-4" /> Back to Tickets
            </Link>
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl">{error}</div>
        </div>
    );
    const isClosed = ticket.status === 'CLOSED';
    const nextStatuses = Array.from(ticket.allowedNextStatuses || []);
    const buttonColors = {
        IN_PROGRESS: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600',
        RESOLVED: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
        CLOSED: 'bg-gradient-to-r from-slate-700 to-slate-900 hover:from-slate-800 hover:to-black',
    };

    return (
        <div className="space-y-6">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition">
                <ArrowLeft className="w-4 h-4" /> Back to All Tickets
            </Link>

            {actionError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{actionError}</span>
                </div>
            )}

            <div className={`bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm space-y-4 ${getPriorityBorder(ticket.priority)}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-indigo-500">#{ticket.id}</span>
                            <PriorityBadge priority={ticket.priority} />
                            <StatusBadge status={ticket.status} />
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-900">{ticket.title}</h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {nextStatuses.length > 0 ? (
                            nextStatuses.map((nextStatus) => {
                                const blocked = nextStatus === 'IN_PROGRESS' && !ticket.assignee;
                                return (
                                    <button key={nextStatus} disabled={submitting || blocked} onClick={() => handleStatusTransition(nextStatus)} className={`px-4 py-2 text-xs font-bold rounded-xl text-white shadow-sm disabled:opacity-40 transition cursor-pointer ${buttonColors[nextStatus] || 'bg-indigo-600'}`}>
                                        Move to {nextStatus.replace('_', ' ')}
                                    </button>
                                );
                            })
                        ) : (
                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-500">Terminal status reached</span>
                        )}
                    </div>
                </div>

                <p className="text-slate-700 whitespace-pre-line text-sm leading-relaxed border-t border-slate-100 pt-4">{ticket.description}</p>

                <form onSubmit={handleAssign} className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-indigo-900">
                        <UserCheck className="w-4 h-4 text-indigo-600" /> Assigned Agent:
                    </div>
                    <input type="text" value={assigneeInput} onChange={(e) => setAssigneeInput(e.target.value)} placeholder="e.g., agent.zoe" className="rounded-xl border border-indigo-200 bg-indigo-50/30 px-3.5 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button type="submit" disabled={submitting} className="px-4 py-1.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs cursor-pointer">
                        {ticket.assignee ? 'Reassign' : 'Assign'}
                    </button>
                    {!ticket.assignee && ticket.status === 'OPEN' && (
                        <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">Assign an agent to unlock IN PROGRESS</span>
                    )}
                </form>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm space-y-4">
                    <h2 className="text-lg font-bold text-indigo-950 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-indigo-600" /> Discussion ({ticket.comments.length})
                    </h2>

                    <div className="space-y-3">
                        {ticket.comments.length === 0 ? (
                            <p className="text-sm text-slate-400 italic">No comments yet. Start the conversation below.</p>
                        ) : (
                            ticket.comments.map((c) => (
                                <div key={c.id} className="p-4 rounded-xl bg-gradient-to-r from-indigo-50/70 to-purple-50/50 border border-indigo-100 space-y-1">
                                    <div className="flex justify-between text-xs">
                                        <span className="font-bold text-indigo-800">@{c.author}</span>
                                        <span className="text-slate-400">{new Date(c.createdAt).toLocaleString()}</span>
                                    </div>
                                    <p className="text-sm text-slate-700">{c.text}</p>
                                </div>
                            ))
                        )}
                    </div>

                    {isClosed ? (
                        <div className="p-3.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold">This ticket is CLOSED. Adding new comments is locked.</div>
                    ) : (
                        <form onSubmit={handleAddComment} className="pt-4 border-t border-slate-100 space-y-3">
                            <input type="text" required value={commentAuthor} onChange={(e) => setCommentAuthor(e.target.value)} placeholder="Your name" className="w-full sm:w-64 rounded-xl border border-slate-300 px-3.5 py-1.5 text-sm" />
                            <textarea required rows={2} value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Write a comment..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                            <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-xs cursor-pointer">
                                Post Comment
                            </button>
                        </form>
                    )}
                </div>

                <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-4">
                    <h2 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                        <History className="w-5 h-5 text-emerald-600" /> Audit History
                    </h2>
                    <p className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 font-medium">
                        <Sparkles className="w-3 h-3" /> Streamed via Apache Kafka
                    </p>

                    {ticket.history.length === 0 ? (
                        <p className="text-sm text-slate-400 italic">No status transitions recorded yet.</p>
                    ) : (
                        <ol className="relative border-l-2 border-emerald-200 ml-2 space-y-4">
                            {ticket.history.map((item) => (
                                <li key={item.id} className="ml-4">
                                    <div className="absolute w-3 h-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full -left-[7px] mt-1 ring-4 ring-emerald-50" />
                                    <p className="text-xs font-extrabold text-slate-800">{item.oldStatus} → {item.newStatus}</p>
                                    <p className="text-xs font-medium text-emerald-700">By @{item.changedBy}</p>
                                    <time className="text-[11px] text-slate-400">{new Date(item.changedAt).toLocaleString()}</time>
                                </li>
                            ))}
                        </ol>
                    )}
                </div>
            </div>
        </div>
    );
}




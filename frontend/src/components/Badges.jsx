export function StatusBadge({ status }) {
    const styles = {
        OPEN: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-xs',
        IN_PROGRESS: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs',
        RESOLVED: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xs',
        CLOSED: 'bg-slate-600 text-slate-100',
    };

    return (
        <span className={`px-3 py-1 text-xs font-bold tracking-wide rounded-full ${styles[status] || 'bg-gray-200 text-gray-800'}`}>
      {status?.replace('_', ' ')}
    </span>
    );
}

export function PriorityBadge({ priority }) {
    const styles = {
        LOW: 'bg-teal-50 text-teal-700 border-teal-300 ring-1 ring-teal-200',
        MEDIUM: 'bg-amber-50 text-amber-800 border-amber-300 ring-1 ring-amber-200',
        HIGH: 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-200 font-bold',
    };

    const dots = {
        LOW: 'bg-teal-500',
        MEDIUM: 'bg-amber-500',
        HIGH: 'bg-rose-500 animate-pulse',
    };

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-md border ${styles[priority] || 'bg-gray-100'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[priority] || 'bg-gray-500'}`} />
            {priority}
    </span>
    );
}

export function getPriorityBorder(priority) {
    if (priority === 'HIGH') return 'border-l-4 border-l-rose-500';
    if (priority === 'MEDIUM') return 'border-l-4 border-l-amber-400';
    return 'border-l-4 border-l-teal-400';
}

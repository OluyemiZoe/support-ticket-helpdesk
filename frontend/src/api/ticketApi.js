import axios from 'axios';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
    headers: { 'Content-Type': 'application/json' },
});

export const ticketApi = {
    getTickets: async ({ status = '', priority = '', page = 0, size = 8 } = {}) => {
        const params = { page, size };
        if (status) params.status = status;
        if (priority) params.priority = priority;
        const { data } = await apiClient.get('/tickets', { params });
        return data;
    },
    getTicketDetails: async (id) => (await apiClient.get(`/tickets/${id}`)).data,
    createTicket: async (payload) => (await apiClient.post('/tickets', payload)).data,
    assignTicket: async (id, assignee) => (await apiClient.patch(`/tickets/${id}/assign`, { assignee })).data,
    updateStatus: async (id, status, changedBy) => (await apiClient.patch(`/tickets/${id}/status`, { status, changedBy })).data,
    addComment: async (id, payload) => (await apiClient.post(`/tickets/${id}/comments`, payload)).data,
};

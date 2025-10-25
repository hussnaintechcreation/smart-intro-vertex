
import React, { useState, useMemo, useEffect } from 'react';
import { Candidate, CandidateStatus, Priority } from '../types';
import { ChevronsUpDownIcon, ChevronUpIcon, ChevronDownIcon, EyeIcon, Trash2Icon, XIcon } from '../components/icons';

const initialCandidates: Candidate[] = [
    { id: '1', name: 'Zainab Ahmed', email: 'zainab.a@example.com', status: CandidateStatus.OFFERED, score: 92, priority: Priority.HIGH, createdAt: new Date(new Date().setDate(new Date().getDate() - 0)).toISOString() },
    { id: '2', name: 'Bilal Khan', email: 'bilal.k@example.com', status: CandidateStatus.INTERVIEWING, score: 85, priority: Priority.HIGH, createdAt: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString() },
    { id: '3', name: 'Ayesha Malik', email: 'ayesha.m@example.com', status: CandidateStatus.PENDING, score: 0, priority: Priority.MEDIUM, createdAt: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString() },
    { id: '4', name: 'Usman Tariq', email: 'usman.t@example.com', status: CandidateStatus.REJECTED, score: 68, priority: Priority.LOW, createdAt: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString() },
    { id: '5', name: 'Fatima Ali', email: 'fatima.a@example.com', status: CandidateStatus.INTERVIEWING, score: 78, priority: Priority.MEDIUM, createdAt: new Date(new Date().setDate(new Date().getDate() - 25)).toISOString() },
    { id: '6', name: 'Hassan Raza', email: 'hassan.r@example.com', status: CandidateStatus.OFFERED, score: 95, priority: Priority.HIGH, createdAt: new Date(new Date().setDate(new Date().getDate() - 40)).toISOString() },
    { id: '7', name: 'Sana Javed', email: 'sana.j@example.com', status: CandidateStatus.PENDING, score: 0, priority: Priority.LOW, createdAt: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString() },
    { id: '8', name: 'Ali Hassan', email: 'ali.h@example.com', status: CandidateStatus.REJECTED, score: 55, priority: Priority.MEDIUM, createdAt: new Date(new Date().setDate(new Date().getDate() - 60)).toISOString() },
];

type SortConfig = {
    key: keyof Candidate;
    direction: 'ascending' | 'descending';
} | null;

interface CandidateListPageProps {
    onViewCandidate: (candidateId: string) => void;
    onBackToDashboard: () => void;
}

const DeleteConfirmationModal: React.FC<{ candidateName: string, onConfirm: () => void, onCancel: () => void }> = ({ candidateName, onConfirm, onCancel }) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-brand-card/80 backdrop-blur-lg border border-red-500/30 rounded-2xl shadow-2xl w-full max-w-md p-8 m-4">
            <h2 className="text-xl font-bold font-display text-brand-text-primary mb-4">Confirm Deletion</h2>
            <p className="text-brand-text-secondary mb-6">
                Are you sure you want to delete the candidate profile for <span className="font-bold text-brand-text-primary">{candidateName}</span>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
                <button
                    onClick={onCancel}
                    className="bg-white/10 text-brand-text-primary px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-colors hover:bg-white/20"
                >
                    Cancel
                </button>
                <button
                    onClick={onConfirm}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-colors hover:bg-red-700"
                >
                    Confirm Delete
                </button>
            </div>
        </div>
    </div>
);


const CandidateListPage: React.FC<CandidateListPageProps> = ({ onViewCandidate, onBackToDashboard }) => {
    const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CandidateStatus | 'all'>('all');
    const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
    const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'this_week' | 'this_month'>('all');
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [candidateToDelete, setCandidateToDelete] = useState<Candidate | null>(null);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const filteredCandidates = useMemo(() => {
        let sortableCandidates = [...candidates];

        if (sortConfig !== null) {
            sortableCandidates.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }

        return sortableCandidates.filter(candidate => {
            const matchesSearch = candidate.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                candidate.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || candidate.status === statusFilter;
            const matchesPriority = priorityFilter === 'all' || candidate.priority === priorityFilter;

            const matchesDate = () => {
                if (dateFilter === 'all') return true;
                const today = new Date();
                const candidateDate = new Date(candidate.createdAt);

                if (dateFilter === 'today') {
                    return candidateDate.toDateString() === today.toDateString();
                }
                if (dateFilter === 'this_week') {
                    const firstDayOfWeek = new Date(today);
                    firstDayOfWeek.setDate(today.getDate() - today.getDay());
                    firstDayOfWeek.setHours(0, 0, 0, 0);
                    const lastDayOfWeek = new Date(firstDayOfWeek);
                    lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);
                    lastDayOfWeek.setHours(23, 59, 59, 999);
                    return candidateDate >= firstDayOfWeek && candidateDate <= lastDayOfWeek;
                }
                if (dateFilter === 'this_month') {
                    return candidateDate.getMonth() === today.getMonth() && candidateDate.getFullYear() === today.getFullYear();
                }
                return true;
            };

            return matchesSearch && matchesStatus && matchesPriority && matchesDate();
        });
    }, [candidates, debouncedSearchTerm, statusFilter, priorityFilter, dateFilter, sortConfig]);

    const requestSort = (key: keyof Candidate) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleConfirmDelete = () => {
        if (candidateToDelete) {
            setCandidates(prev => prev.filter(c => c.id !== candidateToDelete.id));
            setCandidateToDelete(null);
        }
    };

    const getSortIcon = (key: keyof Candidate) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <ChevronsUpDownIcon className="w-4 h-4 ml-2 text-brand-text-secondary/50 opacity-0 group-hover:opacity-100 transition-opacity" />;
        }
        if (sortConfig.direction === 'ascending') {
            return <ChevronUpIcon className="w-4 h-4 ml-2 text-brand-accent-light" />;
        }
        return <ChevronDownIcon className="w-4 h-4 ml-2 text-brand-accent-light" />;
    };
    
    const statusColorMap: Record<CandidateStatus, string> = {
        [CandidateStatus.PENDING]: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        [CandidateStatus.INTERVIEWING]: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        [CandidateStatus.OFFERED]: 'bg-green-500/20 text-green-400 border-green-500/30',
        [CandidateStatus.REJECTED]: 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const priorityColorMap: Record<Priority, string> = {
        [Priority.HIGH]: 'bg-red-500/20 text-red-400 border-red-500/30',
        [Priority.MEDIUM]: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        [Priority.LOW]: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
    };

    const getScoreClass = (score: number) => {
        if (score > 80) return 'text-green-400';
        if (score >= 60 && score <= 80) return 'text-yellow-400';
        if (score > 0 && score < 60) return 'text-red-400';
        return 'text-brand-text-secondary'; // For N/A (score is 0)
    };

    return (
        <>
             <button onClick={onBackToDashboard} className="flex items-center gap-2 text-sm text-brand-accent-light hover:underline mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m15 18-6-6 6-6"/></svg>
                Back to Dashboard
            </button>
            <div className="bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 w-full lg:col-span-4 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as CandidateStatus | 'all')}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(CandidateStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    >
                        <option value="all">All Priorities</option>
                        {Object.values(Priority).map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>
                    <select
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value as 'all' | 'today' | 'this_week' | 'this_month')}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    >
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="this_week">This Week</option>
                        <option value="this_month">This Month</option>
                    </select>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-white/10">
                            <tr>
                                {['name', 'status', 'priority', 'score', 'createdAt'].map((key) => (
                                    <th key={key} className="p-4 uppercase text-sm font-semibold text-brand-text-secondary cursor-pointer group relative" onClick={() => requestSort(key as keyof Candidate)}>
                                        <div className="flex items-center">
                                            {key === 'createdAt' ? 'Created' : key}
                                            {getSortIcon(key as keyof Candidate)}
                                        </div>
                                        <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 capitalize">
                                            Sort by {key === 'createdAt' ? 'Created Date' : key}
                                        </span>
                                    </th>
                                ))}
                                <th className="p-4 uppercase text-sm font-semibold text-brand-text-secondary text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCandidates.map(candidate => (
                                <tr key={candidate.id} className="border-b border-white/10 hover:bg-white/5">
                                    <td className="p-4 font-medium">{candidate.name}<br/><span className="text-xs text-brand-text-secondary">{candidate.email}</span></td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusColorMap[candidate.status]}`}>
                                            {candidate.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${priorityColorMap[candidate.priority]}`}>
                                            {candidate.priority}
                                        </span>
                                    </td>
                                    <td className={`p-4 font-bold ${getScoreClass(candidate.score)}`}>
                                        {candidate.score > 0 ? `${candidate.score}%` : 'N/A'}
                                    </td>
                                    <td className="p-4 text-brand-text-secondary">
                                        {new Date(candidate.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="relative inline-flex items-center group">
                                            <button onClick={() => onViewCandidate(candidate.id)} className="p-2 text-brand-text-secondary hover:text-brand-accent-light rounded-full hover:bg-brand-accent/10 transition-colors"><EyeIcon className="w-5 h-5"/></button>
                                            <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                                View Details
                                            </span>
                                        </div>
                                        <div className="relative inline-flex items-center group ml-2">
                                            <button onClick={() => setCandidateToDelete(candidate)} className="p-2 text-brand-text-secondary hover:text-red-500 rounded-full hover:bg-red-500/10 transition-colors"><Trash2Icon className="w-5 h-5"/></button>
                                             <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                                Delete
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {candidateToDelete && (
                <DeleteConfirmationModal
                    candidateName={candidateToDelete.name}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setCandidateToDelete(null)}
                />
            )}
        </>
    );
};

export default CandidateListPage;
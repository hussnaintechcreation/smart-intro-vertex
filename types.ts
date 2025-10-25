
export enum Theme {
    LIGHT = 'light',
    DARK = 'dark',
}

export enum AuthView {
    LANDING = 'landing',
    LOGIN = 'login',
    SIGNUP = 'signup',
    FORGOT_PASSWORD = 'forgot_password',
}

export enum UserRole {
    CANDIDATE = 'candidate',
    ADMIN = 'admin',
}

export enum CandidateStatus {
    PENDING = 'Pending',
    INTERVIEWING = 'Interviewing',
    OFFERED = 'Offered',
    REJECTED = 'Rejected',
}

export enum Priority {
    HIGH = 'High',
    MEDIUM = 'Medium',
    LOW = 'Low',
}

export interface Candidate {
    id: string;
    name: string;
    email: string;
    status: CandidateStatus;
    score: number;
    priority: Priority;
    createdAt: string; // ISO date string
}

export interface AIAnalysis {
    summary: string;
    strengths: string[];
    improvements: string[];
    sentiment: 'Positive' | 'Mixed' | 'Neutral';
    competencies: { name: string; score: number }[];
}

export interface Interview {
    id: string;
    date: string;
    role: string;
    score: number;
    status: 'Completed' | 'Scheduled';
    analysis: AIAnalysis;
}

export interface CandidateProfileData {
    id: string;
    name: string;
    fatherName: string;
    gender: 'Male' | 'Female' | 'Other';
    dob: string;
    cnic: string;
    photoUrl: string;
    interviews: Interview[];
}

export interface TranscriptSegment {
    speaker: 'Candidate' | 'Interviewer';
    text: string;
    isFinal: boolean;
    timestamp: number;
}

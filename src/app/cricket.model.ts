export interface InningScore { r: number; w: number; o: number; inning: string }
export interface TeamInfo { name: string; img?: string }
export interface Match {
  id?: string;
  name: string;
  venue?: string;
  status?: string;
  teams?: string[];
  teamInfo?: TeamInfo[];
  score?: InningScore[];
  dateTimeGMT?: string;
  matchStarted?: boolean;
  matchEnded?: boolean;
}
export interface ApiResponse { status: string; reason?: string; data?: Match[] }
export type Tab = 'live' | 'done' | 'next';

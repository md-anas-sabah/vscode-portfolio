export interface AnalyticsDay {
  date: string;
  label: string;
  views: number;
  visitors: number;
}

export interface AnalyticsSummary {
  configured: boolean;
  days: AnalyticsDay[];
  current: { views: number; visitors: number };
  previous: { views: number; visitors: number };
  change: { views: number | null; visitors: number | null };
  totalVisitors: number;
  hasData: boolean;
}

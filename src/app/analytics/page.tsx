import { redirect } from 'next/navigation';

// Analytics now lives inside the dashboard as a view toggle (Overview /
// Analytics). Keep this route as a redirect so old links still resolve.
export default function AnalyticsPage() {
    redirect('/dashboard');
}

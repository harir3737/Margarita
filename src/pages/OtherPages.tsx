

import { FinanceDashboard } from '../components/finance/FinanceDashboard';

const PlaceholderPage = ({ title }: { title: string }) => (
    <div className="p-8 max-w-7xl mx-auto h-full flex flex-col items-center justify-center text-center">
        <h2 className="text-3xl font-bold text-text-primary mb-4">{title}</h2>
        <p className="text-text-secondary">This module is coming soon.</p>
    </div>
);

export const FinPage = () => <FinanceDashboard />;
export const NotesPage = () => <PlaceholderPage title="Notes" />;
export const WishlistPage = () => <PlaceholderPage title="Wishlist" />;
export const LinksPage = () => <PlaceholderPage title="Links" />;

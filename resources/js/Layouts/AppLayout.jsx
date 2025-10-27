import Navigation from '@/Components/Navigation';

export default function AppLayout({ children }) {
    return (
        <div className="min-h-screen bg-gray-100">
            <Navigation />
            <main>{children}</main>
        </div>
    );
}

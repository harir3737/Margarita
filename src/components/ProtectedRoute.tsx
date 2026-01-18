import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../features/auth/authService';
import { Loader } from './ui/Loader';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const [loading, setLoading] = useState(true);
    const [session, setSession] = useState<any>(null);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const currentSession = await authService.getSession();
                setSession(currentSession);
            } catch (error) {
                console.error('Auth check user error:', error);
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, []);

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-bg-body">
                <Loader />
            </div>
        );
    }

    if (!session) {
        return <Navigate to="/auth" replace />;
    }

    return <>{children}</>;
};

import { useEffect, useState } from 'react';
import { authService } from '../features/auth/authService';
import type { User } from '@supabase/supabase-js';
import { FiMail, FiShield, FiCalendar } from 'react-icons/fi';
import { gsap } from 'gsap';
import { EditProfileModal } from '../components/EditProfileModal';

const ProfilePage = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUser = await authService.getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                console.error("Error fetching user", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    useEffect(() => {
        if (!loading) {
            gsap.fromTo('.profile-card',
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power2.out' }
            );
        }
    }, [loading]);

    const handleUserUpdate = (updatedUser: User) => {
        setUser(updatedUser);
    };

    if (loading) {
        return <div className="p-8 text-center text-text-secondary">Loading profile...</div>;
    }

    if (!user) {
        return <div className="p-8 text-center text-text-secondary">User not found.</div>;
    }

    // Generate a colorful gradient avatar background based on email length or some property
    const avatarGradient = "bg-gradient-to-br from-pink-400 to-red-600";

    return (
        <div className="p-6 md:p-12 max-w-4xl mx-auto">
            <div className="mb-8 profile-card">
                <h1 className="text-3xl font-bold text-text-primary mb-2">My Profile</h1>
                <p className="text-text-secondary">Manage your account settings and preferences.</p>
            </div>

            <div className="bg-bg-card rounded-3xl shadow-xl overflow-hidden border border-border/50 profile-card">
                {/* Header Banner */}
                <div className="h-32 bg-gradient-to-r from-blue-500/20 to-purple-500/20 relative">
                    <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]"></div>
                </div>

                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-6">
                        <div className={`w-24 h-24 rounded-full ${avatarGradient} border-4 border-bg-card shadow-lg flex items-center justify-center text-white text-3xl font-bold overflow-hidden bg-bg-card`}>
                            {user.user_metadata?.avatar_url ? (
                                <img src={user.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                user.email?.charAt(0).toUpperCase()
                            )}
                        </div>
                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="px-4 py-2 bg-bg-input hover:bg-bg-input/80 border border-border rounded-xl text-sm font-medium transition-colors"
                        >
                            Edit Profile
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h2 className="text-xl font-bold text-text-primary mb-1">
                                {user.user_metadata?.full_name || 'User'}
                            </h2>
                            <p className="text-text-secondary mb-4">{user.email}</p>

                            <div className="flex gap-2 mb-6">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                    Active
                                </span>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                    {user.role || 'User'}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center p-4 bg-bg-body rounded-2xl border border-border/50">
                                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mr-4">
                                    <FiMail />
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary uppercase tracking-wider">Email Address</p>
                                    <p className="font-medium text-text-primary">{user.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center p-4 bg-bg-body rounded-2xl border border-border/50">
                                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 mr-4">
                                    <FiCalendar />
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary uppercase tracking-wider">Joined</p>
                                    <p className="font-medium text-text-primary">
                                        {new Date(user.created_at).toLocaleDateString(undefined, {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center p-4 bg-bg-body rounded-2xl border border-border/50">
                                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 mr-4">
                                    <FiShield />
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary uppercase tracking-wider">User ID</p>
                                    <p className="font-medium text-text-primary text-xs font-mono">{user.id}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {user && (
                <EditProfileModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    currentUser={user}
                    onUpdate={handleUserUpdate}
                />
            )}
        </div>
    );
};

export default ProfilePage;

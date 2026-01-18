
import { useState, useRef, useEffect } from 'react';
import { FaUser, FaSignOutAlt, FaIdBadge } from 'react-icons/fa';
import { authService } from '../features/auth/authService';
import { useNavigate } from 'react-router-dom';

export const UserMenu = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await authService.signOut();
            navigate('/auth');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const handleProfile = () => {
        setIsDropdownOpen(false);
        navigate('/profile');
    }

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-2 border-white dark:border-gray-800 shadow-sm flex items-center justify-center transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
                <FaUser className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-bg-card rounded-xl shadow-lg border border-border py-1 animate-in fade-in zoom-in-95 duration-200 z-50">
                    <button
                        onClick={handleProfile}
                        className="w-full text-left px-4 py-3 text-sm text-text-primary hover:bg-bg-body flex items-center gap-3 transition-colors"
                    >
                        <FaIdBadge className="text-primary" />
                        Profile
                    </button>
                    <div className="h-px bg-border/50 my-1 mx-2"></div>
                    <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-3 transition-colors"
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
};

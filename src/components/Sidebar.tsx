import React from 'react';
import { FaColumns, FaFolder, FaRegStickyNote, FaRegHeart, FaLink, FaBars, FaWallet } from 'react-icons/fa';
import { cn } from '../lib/utils';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
}

const navItems = [
    { icon: FaColumns, label: 'Tasks', path: '/' },
    { icon: FaWallet, label: 'Fin', path: '/fin' },
    { icon: FaRegStickyNote, label: 'Notes', path: '/notes' },
    { icon: FaRegHeart, label: 'Wishlist', path: '/wishlist' },
    { icon: FaLink, label: 'Links', path: '/links' },
];

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
    return (
        <>
            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <div
                className={cn(
                    "fixed md:static inset-y-0 left-0 z-50 bg-bg-sidebar flex flex-col py-6 transition-all duration-300 border-r border-gray-100 h-screen",
                    collapsed && !mobileOpen ? "w-20 px-4" : "w-64 px-6",
                    mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                )}
            >
                {/* Header */}
                <div className="flex items-center gap-4 mb-10 text-text-primary">
                    <button
                        onClick={() => {
                            if (window.innerWidth < 768) {
                                setMobileOpen(false);
                            } else {
                                setCollapsed(!collapsed);
                            }
                        }}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                        <FaBars className="w-6 h-6" />
                    </button>

                    {(!collapsed || mobileOpen) && (
                        <h1 className="text-xl font-bold tracking-tight">Margarita</h1>
                    )}
                </div>

                {/* Nav */}
                <nav className="flex flex-col gap-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.path}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) => cn(
                                "flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm",
                                isActive
                                    ? "bg-sidebar-active-bg text-sidebar-active-text"
                                    : "text-text-secondary hover:bg-gray-100/50 dark:hover:bg-gray-800/50 hover:text-text-primary",
                                collapsed && !mobileOpen ? "justify-center" : ""
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", "flex-shrink-0")} />
                            {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer / Copyright */}
                <div className={cn(
                    "mt-auto text-xs text-text-muted transition-all duration-300",
                    collapsed && !mobileOpen ? "text-center opacity-0 group-hover:opacity-100" : "opacity-100"
                )}>
                    {(!collapsed || mobileOpen) ? (
                        <p>© 2026 Work station</p>
                    ) : null}
                </div>
            </div>
        </>
    );
};

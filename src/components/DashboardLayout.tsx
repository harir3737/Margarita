import { useState } from 'react';

import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { FaBars, FaRegBell } from 'react-icons/fa';
import { ModeToggle } from './ModeToggle';
import { Button } from './ui/Button';
import { UserMenu } from './UserMenu';

export const DashboardLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen w-full bg-bg-body overflow-hidden font-sans transition-colors duration-300">
            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
            />

            <main className="flex-1 flex flex-col h-screen overflow-hidden relative transition-all duration-300">

                {/* Mobile Header Trigger - Visible only on mobile */}
                <div className="md:hidden flex flex-col p-3 bg-bg-sidebar border-b border-border sticky top-0 z-20">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center">
                            <Button variant="ghost" size="sm" onClick={() => setMobileOpen(true)} className="p-2 -ml-2 text-text-primary">
                                <FaBars className="w-6 h-6" />
                            </Button>
                            <span className="font-bold text-lg ml-2 text-text-primary">Margarita</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <ModeToggle />
                            <Button variant="ghost" size="sm" className="rounded-full w-8 h-8 p-0 text-text-secondary relative">
                                <FaRegBell className="w-5 h-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
                            </Button>
                            <UserMenu />
                        </div>
                    </div>

                    {/* Search removed */}
                </div>

                <div className="hidden md:block">
                    <Topbar />
                </div>

                <div className="flex-1 overflow-y-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

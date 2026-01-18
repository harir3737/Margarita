import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../features/auth/authService';
import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { FiMail, FiLock, FiArrowRight, FiLoader } from 'react-icons/fi';

const Authentication: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const containerRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const user = await authService.getCurrentUser();
                if (user) {
                    navigate('/');
                }
            } catch (e) {
                // ignore
            }
        };
        checkAuth();
    }, [navigate]);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(containerRef.current,
                { opacity: 0, scale: 0.95 },
                { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }
            );

            gsap.fromTo(formRef.current,
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, delay: 0.2, ease: "power2.out" }
            );

            gsap.fromTo(titleRef.current,
                { y: -20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, delay: 0.1, ease: "power2.out" }
            );
        }, containerRef);

        return () => ctx.revert();
    }, [isLogin]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { user, error: authError } = isLogin
                ? await authService.signIn(email, password)
                : await authService.signUp(email, password);

            if (authError) {
                throw authError; // Throw validation/supabase errors
            }

            if (user) {
                // Determine redirect or action
                navigate('/');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    // Auto-fill for dev convenience/verification as requested
    const fillAdmin = () => {
        setEmail('adminhari@yopmail.com');
        setPassword('Red@2507');
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-bg-body text-text-primary transition-colors duration-300">
            {/* Background Ambient Effects */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none mix-blend-screen animate-pulse-slow" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/20 blur-[120px] pointer-events-none mix-blend-screen animate-pulse-slow delay-700" />

            <div ref={containerRef} className="relative w-full max-w-md mx-4 p-8 rounded-2xl bg-bg-card/70 backdrop-blur-xl border border-white/20 shadow-2xl z-10">
                <div className="text-center mb-10">
                    <h1 ref={titleRef} className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-600 mb-2 tracking-tight">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-text-secondary text-sm">
                        {isLogin ? 'Enter your credentials to access your workspace' : 'Start your journey with us today'}
                    </p>
                </div>

                <div ref={formRef}>
                    <form onSubmit={handleAuth} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider ml-1">Email</label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors">
                                    <FiMail size={18} />
                                </span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    className="w-full bg-bg-input border border-border text-text-primary rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all duration-300 placeholder:text-text-muted/50"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider ml-1">Password</label>
                            <div className="relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary transition-colors">
                                    <FiLock size={18} />
                                </span>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-bg-input border border-border text-text-primary rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all duration-300 placeholder:text-text-muted/50"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-sm text-center animate-shake">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-primary to-indigo-600 p-[1px] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            <div className="relative bg-transparent h-full w-full rounded-xl py-3.5 flex items-center justify-center text-white font-semibold tracking-wide">
                                {loading ? (
                                    <FiLoader className="animate-spin mr-2" />
                                ) : (
                                    <span className="flex items-center gap-2">
                                        {isLogin ? 'Sign In' : 'Sign Up'} <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                    </span>
                                )}
                            </div>
                        </button>
                    </form>

                    <div className="mt-8 text-center space-y-4">
                        <p className="text-sm text-text-secondary">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError(null);
                                }}
                                className="ml-2 font-medium text-primary hover:text-indigo-600 hover:underline transition-colors focus:outline-none"
                            >
                                {isLogin ? 'Sign up' : 'Log in'}
                            </button>
                        </p>

                        {/* Hidden/Dev convenience */}
                        <button
                            onClick={fillAdmin}
                            className="text-xs text-text-muted/30 hover:text-text-muted transition-colors"
                            title="Auto-fill Admin Credentials"
                        >
                            (Dev: Fill Admin)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Authentication;

import React, { useState, useRef } from 'react';
import { Button } from './ui/Button';
import { FiX, FiCamera } from 'react-icons/fi';
import { authService } from '../features/auth/authService';
import type { User } from '@supabase/supabase-js';

interface EditProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentUser: User;
    onUpdate: (updatedUser: User) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, currentUser, onUpdate }) => {
    const [fullName, setFullName] = useState(currentUser.user_metadata?.full_name || '');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(currentUser.user_metadata?.avatar_url || null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAvatarFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let avatarUrl = currentUser.user_metadata?.avatar_url;

            if (avatarFile) {
                const { publicUrl, error: uploadError } = await authService.uploadAvatar(avatarFile);
                if (uploadError) throw uploadError;
                avatarUrl = publicUrl;
            }

            const { user, error } = await authService.updateProfile({
                full_name: fullName,
                avatar_url: avatarUrl,
            });

            if (error) throw error;

            if (user) {
                onUpdate(user);
                onClose();
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            // Handle error (maybe show a toast)
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-[#0F1115] dark:bg-[#0F1115] rounded-3xl shadow-2xl border border-gray-800 p-8 animate-in zoom-in-95 duration-200 relative">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors"
                >
                    <FiX size={20} />
                </button>

                <h2 className="text-xl font-bold text-white mb-8">Edit Profile</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-24 h-24 rounded-full overflow-hidden bg-[#1A1D23] flex items-center justify-center border border-gray-700/50 shadow-inner group-hover:border-primary/50 transition-colors">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Avatar Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl font-bold text-gray-500 group-hover:text-gray-400 transition-colors">
                                        {currentUser.email?.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[1px]">
                                <FiCamera className="text-white w-7 h-7" />
                            </div>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/*"
                        />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[13px] text-[#6085FF] font-medium hover:text-[#7A9AFF] transition-colors">
                            Change Profile Photo
                        </button>
                    </div>

                    {/* Full Name */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-400 ml-1">Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-[#1A1D23] border border-gray-800 text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#6085FF] focus:ring-1 focus:ring-[#6085FF]/50 transition-all font-medium"
                            placeholder="Enter full name"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end items-center gap-4 pt-4 mt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-sm font-medium text-gray-400 hover:text-white transition-colors px-2"
                        >
                            Cancel
                        </button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-[#6085FF] hover:bg-[#5075FF] text-white text-sm font-semibold rounded-xl px-6 py-2.5 h-auto shadow-[0_4px_20px_-4px_rgba(96,133,255,0.4)] hover:shadow-[0_6px_24px_-4px_rgba(96,133,255,0.5)] transition-all min-w-[140px]"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Saving...</span>
                                </div>
                            ) : (
                                <span>Save Changes</span>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

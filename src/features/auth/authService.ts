import { supabase } from '../../utils/supabase';
import type { AuthError, Session, User } from '@supabase/supabase-js';

export interface AuthResponse {
    user: User | null;
    session: Session | null;
    error: AuthError | null;
}

export const authService = {
    async signUp(email: string, password: string): Promise<AuthResponse> {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });
        return { user: data.user, session: data.session, error };
    },

    async signIn(email: string, password: string): Promise<AuthResponse> {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        return { user: data.user, session: data.session, error };
    },

    async signOut(): Promise<{ error: AuthError | null }> {
        const { error } = await supabase.auth.signOut();
        return { error };
    },

    async getCurrentUser(): Promise<User | null> {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    },

    async getSession(): Promise<Session | null> {
        const { data: { session } } = await supabase.auth.getSession();
        return session;
    },

    async updateProfile(updates: { full_name?: string; avatar_url?: string }): Promise<{ user: User | null; error: AuthError | null }> {
        const { data: { user }, error } = await supabase.auth.updateUser({
            data: updates
        });
        return { user, error };
    },

    async uploadAvatar(file: File): Promise<{ publicUrl: string | null; error: Error | null }> {
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('margarita_bucket')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage.from('margarita_bucket').getPublicUrl(filePath);
            return { publicUrl: data.publicUrl, error: null };
        } catch (error: any) {
            return { publicUrl: null, error };
        }
    }
};

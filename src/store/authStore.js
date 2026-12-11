import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            firebaseUser: null,
            accessToken: null,
            loading: true,
            authError: null,

            setAuthState: ({
                user,
                firebaseUser = null,
                accessToken = null,
            }) =>
                set({
                    user,
                    firebaseUser,
                    accessToken,
                    loading: false,
                    authError: null,
                }),

            setLoading: (loading) => set({ loading }),

            setAuthError: (error) =>
                set({
                    user: null,
                    firebaseUser: null,
                    accessToken: null,
                    loading: false,
                    authError: error,
                }),

            clearAuth: () =>
                set({
                    user: null,
                    firebaseUser: null,
                    accessToken: null,
                    loading: false,
                    authError: null,
                }),
        }),
        {
            name: "problempulse-auth",
            partialize: (state) => ({
                accessToken: state.accessToken,
            }),
        }
    )
);
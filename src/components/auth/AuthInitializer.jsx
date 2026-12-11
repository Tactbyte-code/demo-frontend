"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

export default function AuthInitializer({ children }) {
    const setAuthState = useAuthStore((state) => state.setAuthState);
    const setAuthError = useAuthStore((state) => state.setAuthError);
    const setLoading = useAuthStore((state) => state.setLoading);
    const accessToken = useAuthStore((state) => state.accessToken);

    useEffect(() => {
        setLoading(true);

        const unsubscribe = onAuthStateChanged(
            auth,
            async (firebaseUser) => {
                try {
                    if (firebaseUser) {
                        // Google authentication
                        // Ensure Axios uses the Firebase token for /auth/me.
                        useAuthStore.setState({
                            firebaseUser,
                            accessToken: null,
                        });

                        const response = await api.get("/auth/me");
                        console.log("response from /auth/me: ", response);

                        const backendUser = response.data?.user;

                        if (!backendUser?.id) {
                            throw new Error(
                                "Invalid backend user response"
                            );
                        }

                        setAuthState({
                            user: backendUser,
                            firebaseUser,
                            accessToken: null,
                        });

                        console.log(
                            "Google authentication initialized:",
                            backendUser
                        );

                        return;
                    }

                    // Email/password authentication
                    if (accessToken) {
                        // Ensure Axios uses the backend JWT.
                        useAuthStore.setState({
                            firebaseUser: null,
                        });

                        const response = await api.get("/auth/me");
                        const backendUser = response.data?.user;

                        if (!backendUser?.id) {
                            throw new Error(
                                "Invalid backend user response"
                            );
                        }

                        setAuthState({
                            user: backendUser,
                            firebaseUser: null,
                            accessToken,
                        });

                        console.log(
                            "Email authentication initialized:",
                            backendUser
                        );

                        return;
                    }

                    // No authenticated user
                    setAuthState({
                        user: null,
                        firebaseUser: null,
                        accessToken: null,
                    });
                } catch (error) {
                    console.error(
                        "Authentication initialization failed:",
                        error
                    );

                    if (firebaseUser) {
                        await auth.signOut();
                    }

                    setAuthError(error);
                }
            },
            (error) => {
                console.error("Firebase auth state error:", error);
                setAuthError(error);
            }
        );

        return () => unsubscribe();
    }, [
        accessToken,
        setAuthState,
        setAuthError,
        setLoading,
    ]);

    return children;
}
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function ValidateIdeaWorkspaceGuard({ children }) {
    const router = useRouter();

    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/validate-idea");
        }
    }, [user, loading, router]);

    // Wait until authentication is resolved.
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
            </div>
        );
    }

    // Prevent protected workspace content from flashing before redirect.
    if (!user) return null;

    return children;
}
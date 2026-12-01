"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function PlaystoreWorkspaceGuard({ children }) {
    const router = useRouter();

    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/playstore");
        }
    }, [user, loading, router]);

    // Wait until authentication is resolved.
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#E5F5E9] border-t-[#188038]" />
            </div>
        );
    }

    // Prevent workspace content from flashing before redirect.
    if (!user) return null;

    return children;
}

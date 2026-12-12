import { useAuthStore } from "@/store/authStore";

export const getAuthToken = async () => {
    const { firebaseUser, accessToken } = useAuthStore.getState();

    // Google authentication
    if (firebaseUser) {
        return await firebaseUser.getIdToken();
    }

    // Email/password authentication
    if (accessToken) {
        return accessToken;
    }

    // Guest user
    return null;
};

import { useQuery } from "@tanstack/react-query"
import { MyProfile } from "../apis/MyProfile";

// Navbar / Sidebar only need the user's name and avatar. They share the
// ["profile", userId] cache entry with the profile pages, so the (now slim)
// profile is fetched once instead of once per component.
export const useUserProfile = (userId: string) => {
    return useQuery({
        queryKey: ["profile", userId],
        queryFn: () => MyProfile(userId),
        enabled: !!userId,
        staleTime: 2 * 60 * 1000
    });
}

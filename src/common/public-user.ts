import { User } from '../users/entities/user.entity';

// Shape of a user that is safe to show on public pages:
// no email, phone or bank account.
export function publicUser(user?: User | null) {
  if (!user) return null;
  const p = user.profile;
  return {
    id: user.id,
    fullName: user.fullName,
    profilePicture: user.profilePicture ?? null,
    role: user.role,
    profile: p
      ? {
          bio: p.bio,
          experience: p.experience,
          certifications: p.certifications ?? [],
          storeName: p.storeName,
          storeAddress: p.storeAddress,
          baseLocation: p.baseLocation,
        }
      : null,
  };
}

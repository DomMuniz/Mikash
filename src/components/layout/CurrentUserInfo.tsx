import { getInitials } from "@/lib/user";
import { requireUser } from "@/server/auth/session";
import { UserInfo } from "./UserInfo";

export async function CurrentUserInfo() {
  const user = await requireUser();

  return (
    <UserInfo
      user={{
        name: user.name,
        email: user.email,
        initials: getInitials(user.name),
      }}
    />
  );
}
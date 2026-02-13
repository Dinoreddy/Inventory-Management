import { redirect } from "next/navigation";
import { auth } from "./server";

export async function getUserData() {
  const session = await auth.getSession();
  if (!session.data?.user.id) {
    redirect("/auth/sign-in");
  }
  return session.data.user;
}

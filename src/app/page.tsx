import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

async function RootRedirect() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  redirect(session.role === "ADMIN" ? "/admin" : "/rooms");
  return null;
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <RootRedirect />
    </Suspense>
  );
}
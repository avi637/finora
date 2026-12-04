import { redirect } from "next/navigation";

export default function Home() {
  // Phase 3 will route signed-out visitors to /login instead (Architecture §7).
  redirect("/dashboard");
}

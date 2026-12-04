import { redirect } from "next/navigation";
import { SettingsView } from "@/components/settings/settings-view";
import { getSessionProfile } from "@/lib/supabase/queries";
import { displayNameFromEmail } from "@/lib/utils";

/** Human label for the configured AI provider (PRD FR-5.4, read-only display). */
function providerLabel(provider: string | undefined): string {
  if (!provider) return "Not configured";
  if (provider.toLowerCase() === "openai") return "OpenAI";
  if (provider.toLowerCase() === "groq") return "Groq";
  return provider;
}

/**
 * Settings is a Server Component: it resolves the session (same real check
 * as the app layout, covered by this segment's `loading.tsx`) and hands plain
 * serializable props to the interactive view (Rules.md §2).
 */
export default async function SettingsPage() {
  const session = await getSessionProfile();
  if (!session) {
    redirect("/login");
  }

  const email = session.user.email ?? "";
  const initialName =
    session.profile?.full_name?.trim() || displayNameFromEmail(email);

  return (
    <SettingsView
      initialName={initialName}
      email={email}
      provider={providerLabel(process.env.AI_PROVIDER)}
    />
  );
}

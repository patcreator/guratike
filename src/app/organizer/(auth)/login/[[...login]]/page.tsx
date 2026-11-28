import { SignIn } from "@clerk/nextjs";
import { sanitizeRedirect } from "@/lib/auth/redirect";
import { RedirectSaver } from "../../_components/redirect-saver";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = sanitizeRedirect((await searchParams).next);
  const callback = next
    ? `/organizer/auth-callback?next=${encodeURIComponent(next)}`
    : "/organizer/auth-callback";

  return (
    <main className="flex min-h-screen items-center justify-center">
      <RedirectSaver target={next} />
      <SignIn
        path="/organizer/login"
        routing="path"
        signUpUrl="/organizer/sign-up"
        forceRedirectUrl={callback}
      />
    </main>
  );
}
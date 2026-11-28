import { SignUp } from "@clerk/nextjs";
import { sanitizeRedirect } from "@/lib/auth/redirect";
import { RedirectSaver } from "../../_components/redirect-saver";

export default async function SignUpPage({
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
      <SignUp
        path="/organizer/sign-up"
        routing="path"
        signInUrl="/organizer/login"
        forceRedirectUrl={callback}
      />
    </main>
  );
}
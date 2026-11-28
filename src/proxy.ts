import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isOrganizer = createRouteMatcher(["/organizer(.*)"]);
const isAuthPage = createRouteMatcher(["/organizer/login(.*)", "/organizer/sign-up(.*)"]);
const isCallback = createRouteMatcher(["/organizer/auth-callback(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isOrganizer(req) || isCallback(req)) return;

  const { userId } = await auth();

  if (isAuthPage(req)) {
    // already signed in -> skip the login page
    if (userId) return NextResponse.redirect(new URL("/organizer/auth-callback", req.url));
    return;
  }

  if (!userId) {
    const url = new URL("/organizer/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
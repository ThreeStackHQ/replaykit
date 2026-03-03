import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db";
import { workspaces } from "@replaykit/db";
import { eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { env } from "./env";

const nanoid8 = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 8);
const nanoid32 = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 32);

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      workspaceId?: string;
      plan?: string;
    };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // DrizzleAdapter infers tables from db schema; explicit table overrides
  // cause type-version conflicts between @auth/drizzle-adapter and drizzle-orm@0.30
  adapter: DrizzleAdapter(db),
  providers: [
    GitHub({
      clientId: env.GITHUB_ID,
      clientSecret: env.GITHUB_SECRET,
    }),
    Google({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        try {
          const existing = await db
            .select()
            .from(workspaces)
            .where(eq(workspaces.userId, user.id))
            .limit(1);

          if (existing.length > 0) {
            const ws = existing[0];
            token["workspaceId"] = ws.id;
            token["plan"] = ws.plan;
          } else {
            // New user — auto-create workspace
            const slug = nanoid8();
            const apiKey = `rk_live_${nanoid32()}`;

            const [newWs] = await db
              .insert(workspaces)
              .values({
                userId: user.id,
                name: `${user.name ?? user.email ?? "My"}'s Workspace`,
                slug,
                apiKey,
                plan: "free",
                sessionsThisMonth: 0,
              })
              .returning();

            token["workspaceId"] = newWs.id;
            token["plan"] = "free";
          }
        } catch (err) {
          console.error("[auth] workspace init error:", err);
        }
      }
      return token;
    },

    session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
        session.user.workspaceId = token["workspaceId"] as string | undefined;
        session.user.plan = token["plan"] as string | undefined;
      }
      return session;
    },
  },
});

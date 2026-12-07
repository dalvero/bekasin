/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/auth.ts - FIXED VERSION
import { NextAuthOptions, getServerSession, User } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/email";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Remove conflicting declarations - use the ones from next-auth.d.ts only

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    // Google OAuth Provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      allowDangerousEmailAccountLinking: true, // PENTING: Enable account linking
    }),

    // Email Provider untuk magic link (hanya jika email config tersedia)
    ...(process.env.EMAIL_SERVER_HOST && process.env.EMAIL_FROM
      ? [
          EmailProvider({
            server: {
              host: process.env.EMAIL_SERVER_HOST,
              port: Number(process.env.EMAIL_SERVER_PORT || 587),
              auth: {
                user: process.env.EMAIL_SERVER_USER!,
                pass: process.env.EMAIL_SERVER_PASSWORD!,
              },
            },
            from: process.env.EMAIL_FROM,
          }),
        ]
      : []),

    // Credentials Provider untuk manual login
    CredentialsProvider({
      id: "credentials",
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password diperlukan");
        }

        try {
          // Cari user berdasarkan email
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });

          if (!user) {
            throw new Error("Email tidak terdaftar");
          }

          // Jika user tidak punya password (OAuth only user)
          if (!user.password) {
            throw new Error(
              "Akun ini terdaftar melalui OAuth. Gunakan metode login yang sesuai."
            );
          }

          // Verify password
          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValidPassword) {
            throw new Error("Password salah");
          }

          // Return user with all required properties from next-auth.d.ts
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role || "USER",
            sellerApplicationStatus: user.sellerApplicationStatus,
            emailVerified: user.emailVerified,
            bio: user.bio,
            phoneNumber: user.phoneNumber,
            sellerApplicationData: user.sellerApplicationData,
            sellerApplicationNotes: user.sellerApplicationNotes,
            sellerApplicationReviewedAt: user.sellerApplicationReviewedAt,
            sellerApplicationReviewerId: user.sellerApplicationReviewerId,
            createdAt: user.createdAt,
          };
        } catch (error) {
          console.error("Credentials authorize error:", error);
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          // Cek apakah user sudah ada dengan email yang sama
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! },
          });

          // Type assertion untuk Google profile
          const googleProfile = profile as any;

          if (existingUser && !existingUser.image && googleProfile?.picture) {
            // Update user info dari Google profile
            await prisma.user.update({
              where: { id: existingUser.id },
              data: {
                image: googleProfile.picture,
                name: googleProfile.name || existingUser.name,
              },
            });
          }
        } catch (error) {
          console.error("Google signIn callback error:", error);
        }
      }
      return true;
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = (token.role as string) || "USER";
        session.user.name = (token.name as string) ?? session.user.name;
        session.user.image = (token.picture as string) ?? session.user.image;
        session.user.sellerApplicationStatus =
          (token.sellerApplicationStatus as any) ?? null;
      }
      return session;
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "USER";
        token.name = user.name;
        token.picture = user.image;
        token.sellerApplicationStatus = user.sellerApplicationStatus;
      }
      if (trigger === "update") {
        // Sinkronkan perubahan profil/avatar dari client atau DB
        if (session?.user?.name !== undefined) token.name = session.user.name;
        if (session?.user?.image !== undefined)
          token.picture = session.user.image;
        if (token.sub) {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.sub },
            select: {
              role: true,
              name: true,
              image: true,
              sellerApplicationStatus: true,
            },
          });
          if (dbUser) {
            token.role = dbUser.role || "USER";
            token.name = dbUser.name;
            token.picture = dbUser.image;
            token.sellerApplicationStatus = dbUser.sellerApplicationStatus;
          }
        }
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login", // Redirect errors to login page
  },
  events: {
    async createUser({ user }) {
      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const isAdminEmail =
        Boolean(adminEmail) && user.email?.toLowerCase() === adminEmail;
      const defaultAvatarUrl = `/img/profile/${Math.floor(Math.random() * 20) + 1}.png`;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          role: isAdminEmail ? "ADMIN" : user.role || "USER",
          ...(!user.image ? { image: defaultAvatarUrl } : {}),
        },
      });
    },
    async linkAccount({ user }) {
      console.log(`Account linked for user ${user.id}`);
    },
  },
};

export const getAuthSession = () => getServerSession(authOptions);

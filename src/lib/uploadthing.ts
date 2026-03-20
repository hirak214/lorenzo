import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  listingImage: f({ image: { maxFileSize: "2MB", maxFileCount: 8 } })
    .middleware(async ({ req }) => {
      // Check authentication - only allow logged-in users to upload
      const { getServerSession } = await import("next-auth");
      const { authOptions } = await import("@/lib/auth/auth-options");
      const session = await getServerSession(authOptions);
      if (!session?.user) throw new Error("Unauthorized");
      return { userId: (session.user as any).id };
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

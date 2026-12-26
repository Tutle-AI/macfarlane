"use server";
import {
  load,
  write,
  signature,
  credentials,
  verify,
  replacePassword,
  signedIn,
  storageReady,
  type Site,
} from "../store";
import { cookies } from "next/headers";
import { z } from "zod";
import sharp from "sharp";
import { redirect } from "next/navigation";

export async function login(form: FormData) {
  const password = String(form.get("password"));
  if (
    !storageReady ||
    !process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_PASSWORD.length < 16
  )
    redirect("/admin?setup=1");
  const record = await credentials();
  if (!(await verify(password, record))) {
    await new Promise((r) => setTimeout(r, 750));
    redirect("/admin?error=1");
  }
  await startSession(record.salt);
  redirect("/admin");
}
async function startSession(salt: string) {
  const expires = String(Date.now() + 7 * 86400000);
  (await cookies()).set("smu", expires + "." + signature(expires, salt), {
    httpOnly: true,
    secure: !!process.env.VERCEL,
    sameSite: "lax",
    maxAge: 604800,
    path: "/admin",
  });
}
export async function changePassword(form: FormData) {
  const record = await credentials();
  if (!(await signedIn(record))) return "Please sign in again.";
  const password = String(form.get("next") ?? "");
  const current = String(form.get("current") ?? "");
  if (password.trim().length < 12 || password.length > 256)
    return "Use 12 to 256 characters for your new password.";
  if (password !== form.get("confirm")) return "The new passwords don’t match.";
  if (!(await verify(current, record)))
    return "Your current password is incorrect.";
  if (current === password) return "Choose a different password.";
  const salt = await replacePassword(password, record.tag);
  await startSession(salt);
  return "";
}
export async function logout() {
  (await cookies()).delete({ name: "smu", path: "/admin" });
  redirect("/admin");
}
const links = z.array(
  z.object({
    label: z.string().trim().min(1),
    url: z
      .string()
      .trim()
      .refine(
        (s) =>
          /^\/[a-z0-9-]*$/.test(s) ||
          (/^https?:\/\//i.test(s) && URL.canParse(s)),
      ),
  }),
);
const image = z
  .string()
  .regex(/^(?:|\/(?:images\/)?[\w-]+\.(?:webp|png|jpg))$/);
const schema = z.object({
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  banner: image,
  links,
  items: z.array(
    z.object({
      title: z.string().trim().min(1),
      body: z.string().trim().min(1),
      date: z.union([z.literal(""), z.iso.date()]),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      author: z.string().trim(),
      category: z.string().min(1),
      image,
      links,
      page: z.boolean(),
      menu: z.boolean(),
      live: z.boolean(),
    }),
  ),
});
export async function save(
  input: Site,
  revision: string,
  file: File | null,
  target: string,
) {
  if (!(await signedIn()))
    return { error: "Sign in again in another tab, then try saving here." };
  const result = schema.safeParse(input);
  if (!result.success)
    return {
      error:
        "Check your title, text and links. Web addresses should begin with https://.",
    };
  const site = result.data;
  try {
    const current = await load();
    if (current.revision !== revision)
      return {
        error:
          "Changes were saved elsewhere. Copy your text and refresh before editing again.",
      };
    if (file) {
      const name = crypto.randomUUID() + ".webp";
      const buffer = await sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 45000000,
      })
        .rotate()
        .resize({ width: 2200, withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer();
      await write(name, buffer);
      if (target === ":banner") site.banner = "/images/" + name;
      else site.items.find((x) => x.slug === target)!.image = "/images/" + name;
    }
    const next = crypto.randomUUID();
    if (current.revision !== "start")
      await write(
        "backup-" + crypto.randomUUID() + ".json",
        Buffer.from(JSON.stringify(current.site)),
      );
    await write(
      "site.json",
      Buffer.from(JSON.stringify({ ...site, revision: next })),
      current.tag,
    );
    return { site, revision: next };
  } catch (e) {
    console.error(e);
    return {
      error: "Could not save. Check the image and connection, then try again.",
    };
  }
}

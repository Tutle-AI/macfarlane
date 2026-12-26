import seed from "./seed.json";
import { get, put } from "@vercel/blob";
import fs from "node:fs/promises";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual, scrypt, randomBytes } from "node:crypto";
import { defaultColor } from "./theme";

export type Site = typeof seed & { color: string };
export type Entry = Site["items"][number];
const cloud = Boolean(
  process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN,
);
export const storageReady = cloud || !process.env.VERCEL;
const key = "site.json";
const folder = process.env.SMU_LOCAL_DIR || ".local";
export async function read(name: string) {
  if (!storageReady) return null;
  if (cloud) {
    const result = await get(name, { access: "private", useCache: false });
    if (!result) return null;
    if (result.statusCode !== 200) throw Error("Storage unavailable");
    return {
      data: Buffer.from(await new Response(result.stream).arrayBuffer()),
      tag: result.blob.etag,
    };
  }
  try {
    return { data: await fs.readFile(folder + "/" + name), tag: "" };
  } catch (e: any) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
export async function write(name: string, data: Buffer, tag?: string) {
  if (cloud) {
    await put(name, data, {
      access: "private",
      allowOverwrite: !!tag,
      ifMatch: tag || undefined,
      addRandomSuffix: false,
    });
    return;
  }
  if (process.env.VERCEL) throw Error("Connect a private Blob store");
  await fs.mkdir(folder, { recursive: true });
  const tmp = folder + "/" + crypto.randomUUID();
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, folder + "/" + name);
}
export async function load() {
  const saved = await read(key);
  const {
    revision = "start",
    color = defaultColor,
    ...data
  } = saved ? JSON.parse(saved.data.toString()) : seed;
  return {
    site: { ...data, color } as Site,
    tag: saved?.tag,
    revision: revision as string,
  };
}
export function signature(value: string, salt: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 16)
    throw Error("Set ADMIN_PASSWORD with at least 16 characters");
  return createHmac("sha256", password)
    .update(salt + "." + value)
    .digest("hex");
}
export function matches(a: string, b: string) {
  return (
    a.length === b.length &&
    timingSafeEqual(Buffer.from(a, "utf16le"), Buffer.from(b, "utf16le"))
  );
}
const authKey = "admin.json";
export async function credentials() {
  const record = await read(authKey);
  if (!record) return { salt: "initial", hash: null, tag: undefined };
  const { salt, hash } = JSON.parse(record.data.toString());
  if (!salt || !hash) throw Error("Invalid admin record");
  return { salt: salt as string, hash: hash as string, tag: record.tag };
}
function derive(password: string, salt: string) {
  return new Promise<string>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key.toString("hex"))),
    ),
  );
}
export async function verify(
  password: string,
  record: Awaited<ReturnType<typeof credentials>>,
) {
  if (!password || password.length > 1024) return false;
  return record.hash === null
    ? matches(password, process.env.ADMIN_PASSWORD || "")
    : matches(await derive(password, record.salt), record.hash);
}
export async function replacePassword(password: string, tag?: string) {
  const salt = randomBytes(24).toString("hex");
  const hash = await derive(password, salt);
  await write(authKey, Buffer.from(JSON.stringify({ salt, hash })), tag);
  return salt;
}
export async function signedIn(
  record?: Awaited<ReturnType<typeof credentials>>,
) {
  const [expires, token] = ((await cookies()).get("smu")?.value || "").split(
    ".",
  );
  return (
    Number(expires) > Date.now() &&
    matches(
      signature(expires, (record ?? (await credentials())).salt),
      token || "",
    )
  );
}

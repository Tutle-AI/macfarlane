import { read } from "../../store";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const file = /^[a-f0-9-]{36}\.webp$/.test(name) ? await read(name) : null;
  return file
    ? new Response(new Uint8Array(file.data), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      })
    : new Response(null, { status: 404 });
}

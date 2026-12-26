import { load, signedIn, storageReady } from "../store";
import { login } from "./actions";
import Editor from "./editor";
import { Logo } from "../view";
export const metadata = { title: "Site editor", robots: { index: false } };
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup?: string }>;
}) {
  const q = await searchParams;
  if (!storageReady || (process.env.ADMIN_PASSWORD?.length ?? 0) < 16)
    return (
      <div className="login panel">
        <Logo />
        <h1>Site editor</h1>
        <p>
          Editing is unavailable in this environment. The site owner needs to
          connect private storage and set the admin password.
        </p>
      </div>
    );
  if (!(await signedIn()))
    return (
      <form className="login panel" action={login}>
        <Logo />
        <h1>Site editor</h1>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {q.error && <p>That password didn’t match. Please try again.</p>}
        {q.setup && <p>Set ADMIN_PASSWORD before signing in.</p>}
        <button className="primary">Sign in</button>
      </form>
    );
  const { site, revision } = await load();
  return <Editor initial={site} version={revision} />;
}

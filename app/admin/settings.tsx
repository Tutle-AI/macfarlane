import { useState } from "react";
import { Check } from "lucide-react";
import { defaultColor, theme } from "../theme";
import type { Site } from "../store";
import { changePassword } from "./actions";

const colors = {
  Pink: defaultColor,
  Red: "#bf2639",
  Orange: "#bd4900",
  Green: "#16734b",
  Teal: "#00707a",
  Blue: "#245bbd",
  Purple: "#7843b3",
};

export default function Settings({
  site,
  busy,
  working,
  changed,
  onColor,
  save,
  message,
}: {
  site: Site;
  busy: boolean;
  working: (v: boolean) => void;
  changed: boolean;
  onColor: (v: string) => void;
  save: () => void;
  message: string;
}) {
  const [notice, notify] = useState("");
  async function update(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    working(true);
    notify("");
    try {
      const error = await changePassword(data);
      if (!error) form.reset();
      notify(
        error || "Password changed. You’re still signed in on this device.",
      );
    } catch {
      notify(
        "Could not confirm the change. Check your connection and try signing in again.",
      );
    } finally {
      working(false);
    }
  }
  return (
    <section className="settings">
      <h1>Settings</h1>
      <fieldset disabled={busy}>
        <h2>Main color</h2>
        <p>
          Choose a color to match your banner. Light colors appear darker on
          text.
        </p>
        <div className="colorPreview" style={theme(site.color)}>
          <img
            className="sample"
            src={site.banner}
            alt="Current homepage banner"
          />
          <h3>
            <i>✦</i> News &amp; Updates
          </h3>
          <strong>Read more →</strong>
        </div>
        <div className="palette">
          {Object.entries(colors).map(([name, value]) => (
            <button
              key={name}
              aria-label={name}
              title={name}
              aria-pressed={site.color === value}
              style={{ background: value }}
              onClick={() => onColor(value)}
            >
              {site.color === value && <Check size={20} color="white" />}
            </button>
          ))}
          <label>
            <input
              type="color"
              value={site.color}
              onChange={(e) => onColor(e.target.value)}
            />
            Custom color
          </label>
        </div>
        <div className="actions">
          <button className="primary" disabled={!changed} onClick={save}>
            Save color
          </button>
          <button onClick={() => onColor(defaultColor)}>
            Restore original pink
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </fieldset>
      <form onSubmit={update}>
        <fieldset disabled={busy}>
          <h2>Change password</h2>
          <p>
            Use at least 12 characters. This will sign you out on other devices.
          </p>
          <label>
            Current password
            <input
              required
              type="password"
              name="current"
              autoComplete="current-password"
            />
          </label>
          <label>
            New password
            <input
              required
              type="password"
              name="next"
              minLength={12}
              maxLength={256}
              autoComplete="new-password"
            />
          </label>
          <label>
            Confirm new password
            <input
              required
              type="password"
              name="confirm"
              minLength={12}
              maxLength={256}
              autoComplete="new-password"
            />
          </label>
          <button className="primary">Change password</button>
          {notice && <p role="status">{notice}</p>}
        </fieldset>
      </form>
    </section>
  );
}

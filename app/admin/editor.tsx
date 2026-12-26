"use client";
import { useState, useEffect } from "react";
import { Story, Logo } from "../view";
import type { Site, Entry } from "../store";
import { save, logout } from "./actions";
import { ChevronRight, Plus } from "lucide-react";
import Settings from "./settings";

function Links({
  links,
  update,
}: {
  links: Site["links"];
  update: (links: Site["links"]) => void;
}) {
  return (
    <>
      {links.map((link, i) => (
        <div className="row" key={i}>
          {(["label", "url"] as const).map((k) => (
            <input
              key={k}
              aria-label={k}
              required
              placeholder={k === "label" ? "Link name" : "https://…"}
              value={link[k]}
              onChange={(e) =>
                update(
                  links.map((l, j) =>
                    i === j ? { ...l, [k]: e.target.value } : l,
                  ),
                )
              }
            />
          ))}
          <button
            type="button"
            onClick={() => update(links.filter((_, j) => i !== j))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...links, { label: "", url: "" }])}
      >
        <Plus size={17} /> Add a link
      </button>
    </>
  );
}
export default function Editor({
  initial,
  version,
}: {
  initial: Site;
  version: string;
}) {
  const [site, set] = useState(initial),
    [rev, revision] = useState(version),
    [tab, select] = useState("Posts"),
    [entry, edit] = useState<Entry | null>(null),
    [file, upload] = useState<File | null>(null),
    [src, show] = useState(""),
    [busy, working] = useState(false),
    [message, tell] = useState(""),
    [preview, view] = useState(false),
    [draft, modify] = useState(initial);
  const pages = tab === "Pages",
    banner = tab === "Banner",
    footer = tab === "Footer links";
  const dirty =
    (!!entry && !site.items.includes(entry)) || draft !== site || !!file;
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    if (dirty) window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (!file) {
      show("");
      return;
    }
    const url = URL.createObjectURL(file);
    show(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function reset(s: Site) {
    edit(null);
    view(false);
    upload(null);
    modify(s);
    tell("");
  }
  function go(t: string) {
    if (dirty && !confirm("Leave without saving?")) return;
    reset(site);
    select(t);
  }
  function patch(p: Partial<Entry>) {
    edit({ ...entry!, ...p });
  }
  function create() {
    edit({
      title: "",
      body: "",
      page: pages,
      menu: pages,
      author: "",
      category: pages ? "Page" : "News",
      links: [],
      live: false,
      date: pages ? "" : new Date().toLocaleDateString("sv-SE"),
      image: "",
      slug: "",
    });
    tell("");
  }
  async function submit(live = true) {
    working(true);
    tell("");
    try {
      let next = draft,
        target = ":banner";
      if (entry) {
        const base =
          entry.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 90) || "story";
        target = entry.slug || base;
        let n = 2;
        while (
          !entry.slug &&
          (["admin", "images", "api"].includes(target) ||
            site.items.some((x) => x.slug === target))
        )
          target = base + "-" + n++;
        const updated = { ...entry, slug: target, live };
        next = {
          ...site,
          items: entry.slug
            ? site.items.map((x) => (x.slug === target ? updated : x))
            : [updated, ...site.items],
        };
      }
      const result = await save(next, rev, file, target);
      if (!result.site) {
        tell(result.error || "Please try again.");
        return;
      }
      set(result.site);
      revision(result.revision);
      reset(result.site);
      tell(
        live
          ? "Saved. Your changes are live."
          : "Draft saved. Only you can see it.",
      );
      window.scrollTo(0, 0);
    } catch {
      tell("Could not save. Try a smaller photo or check your connection.");
    } finally {
      working(false);
    }
  }
  return (
    <div className="admin">
      <header>
        <Logo />
        <a href="/" target="_blank">
          View site ↗
        </a>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </header>
      <div className="tabs">
        {["Posts", "Pages", "Banner", "Footer links", "Settings"].map((t) => (
          <button
            disabled={busy}
            key={t}
            aria-pressed={t === tab}
            onClick={() => go(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="panel">
        {tab === "Settings" ? (
          <Settings
            site={draft}
            busy={busy}
            working={working}
            changed={draft.color !== site.color}
            onColor={(color) => {
              tell("");
              modify(color === site.color ? site : { ...site, color });
            }}
            save={() => submit()}
            message={message}
          />
        ) : entry || footer || banner ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <fieldset disabled={busy}>
              <h1>
                {banner
                  ? "Homepage banner"
                  : footer
                    ? tab
                    : (entry?.slug ? "Edit " : "New ") +
                      (pages ? "page" : "post")}
              </h1>
              {entry && (
                <>
                  <label>
                    Title
                    <input
                      required
                      value={entry.title}
                      onChange={(e) => patch({ title: e.target.value })}
                    />
                  </label>
                  {pages ? (
                    <label>
                      <input
                        type="checkbox"
                        checked={entry.menu}
                        onChange={(e) => patch({ menu: e.target.checked })}
                      />{" "}
                      Show in the main menu
                    </label>
                  ) : (
                    <div className="row">
                      <label>
                        Category
                        <select
                          value={entry.category}
                          onChange={(e) => patch({ category: e.target.value })}
                        >
                          {[
                            "News",
                            "Stories",
                            "Television",
                            "Music",
                            "Community",
                          ].map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Author (optional)
                        <input
                          value={entry.author}
                          onChange={(e) => patch({ author: e.target.value })}
                        />
                      </label>
                      <label>
                        Date
                        <input
                          type="date"
                          required
                          value={entry.date}
                          onChange={(e) => patch({ date: e.target.value })}
                        />
                      </label>
                    </div>
                  )}
                  <label>
                    {pages ? "Page text" : "Your story"}
                    <textarea
                      required
                      rows={10}
                      value={entry.body}
                      onChange={(e) => patch({ body: e.target.value })}
                    />
                  </label>
                </>
              )}
              {!footer && (
                <>
                  <label>
                    {banner
                      ? "Choose a wide image, about 3 times as wide as it is tall (up to 3.5 MB)."
                      : "Photo (optional, up to 3.5 MB)"}
                    <input
                      key={(entry?.image || draft.banner) + String(!!file)}
                      type="file"
                      accept="image/jpeg,image/webp,image/png"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f && f.size > 3500000) {
                          e.target.value = "";
                          tell("Choose an image smaller than 3.5 MB.");
                          return;
                        }
                        tell("");
                        upload(f || null);
                      }}
                    />
                  </label>
                  {(src || entry?.image || banner) && (
                    <img
                      className="sample"
                      alt="Preview"
                      src={src || entry?.image || draft.banner}
                    />
                  )}
                  {banner ? (
                    <div className="row">
                      {["/banner.webp", "/header.jpg"].map((url, i) => (
                        <button
                          type="button"
                          key={url}
                          onClick={() => {
                            upload(null);
                            modify({ ...site, banner: url });
                          }}
                        >
                          {i ? "Use original banner" : "Use pink banner"}
                        </button>
                      ))}
                    </div>
                  ) : (
                    (src || entry?.image) && (
                      <button
                        type="button"
                        onClick={() => {
                          upload(null);
                          patch({ image: "" });
                        }}
                      >
                        Remove photo
                      </button>
                    )
                  )}
                </>
              )}
              {!banner && (
                <>
                  <p>
                    {footer
                      ? "These appear at the bottom of every page."
                      : "Links below the text (optional)"}
                  </p>
                  <Links
                    links={entry?.links || draft.links}
                    update={(links) =>
                      entry ? patch({ links }) : modify({ ...site, links })
                    }
                  />
                </>
              )}
              {entry && (
                <>
                  <button type="button" onClick={() => view(!preview)}>
                    {preview ? "Close preview" : "Preview"}
                  </button>
                  {preview && (
                    <Story item={{ ...entry, image: src || entry.image }} />
                  )}
                </>
              )}
              <div className="actions">
                <button className="primary">
                  {busy
                    ? "Saving…"
                    : entry && !entry.live
                      ? "Publish"
                      : "Save changes"}
                </button>
                {entry && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!entry.live || confirm("Hide this from readers?"))
                        submit(false);
                    }}
                  >
                    {entry.live ? "Unpublish" : "Save draft"}
                  </button>
                )}
                <button type="button" onClick={() => go(tab)}>
                  Cancel
                </button>
              </div>
            </fieldset>
          </form>
        ) : (
          <>
            <div className="row">
              <h1>{tab}</h1>
              <button className="primary" onClick={create}>
                <Plus size={18} /> New {pages ? "page" : "post"}
              </button>
            </div>
            {site.items
              .filter((x) => x.page === pages)
              .map((x) => (
                <button
                  className="list"
                  key={x.slug}
                  onClick={() => {
                    edit(x);
                    tell("");
                  }}
                >
                  {x.title}
                  <small>
                    {!x.live ? "Draft" : pages ? "Published" : x.date}
                  </small>
                  <ChevronRight size={18} />
                </button>
              ))}
          </>
        )}
        {tab !== "Settings" && message && <p role="status">{message}</p>}
      </div>
    </div>
  );
}

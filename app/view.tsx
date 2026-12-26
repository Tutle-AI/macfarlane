"use client";
import { theme } from "./theme";
import { useState } from "react";
import {
  Search,
  Menu,
  X,
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import type { Entry, Site } from "./store";
const date = (s: string) =>
  s &&
  new Date(s + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="Seth MacFarlane Unlimited home">
      SMU<i>✦</i>
    </a>
  );
}
export function Story({ item: x }: { item: Entry }) {
  return (
    <article className="story">
      {!x.page && <Meta item={x} />}
      <h1>{x.title}</h1>
      {x.image && <img src={x.image} alt="" />}
      {x.body.split(/\n\n+/).map((p, i) => (
        <p key={i}>
          {x.page && p.length < 35 && !p.includes(".") ? (
            <strong>{p}</strong>
          ) : (
            p
          )}
        </p>
      ))}
      {x.links.map((l, i) => (
        <a
          className="related"
          key={i}
          href={/^https?:\/\/|^\/[a-z0-9-]*$/i.test(l.url) ? l.url : undefined}
        >
          {l.label} ↗
        </a>
      ))}
    </article>
  );
}
function Meta({ item: x }: { item: Entry }) {
  return (
    <div className="meta">
      <b>{x.category}</b> <span>•</span> {date(x.date)}
      {x.author && <span className="credit">by {x.author}</span>}
    </div>
  );
}
export default function SiteView({
  site,
  slug,
}: {
  site: Site;
  slug?: string;
}) {
  const [search, setSearch] = useState(false),
    [q, query] = useState(""),
    [menu, toggle] = useState(false),
    [filter, change] = useState("");
  const item = site.items.find((x) => x.slug === slug);
  const posts = site.items.filter((x) => !x.page);
  const visible = search
    ? site.items.filter((x) =>
        (x.title + " " + x.body).toLowerCase().includes(q.toLowerCase()),
      )
    : posts.filter((x) => !filter || x.category === filter);
  return (
    <div style={theme(site.color)}>
      <header className="wrap">
        <Logo />
        <nav className={menu ? "open" : ""}>
          <a aria-current={!slug ? "page" : undefined} href="/">
            Home
          </a>
          {site.items
            .filter((x) => x.page && x.menu)
            .map((x) => (
              <a
                key={x.slug}
                href={"/" + x.slug}
                aria-current={slug === x.slug ? "page" : undefined}
              >
                {x.title}
              </a>
            ))}
        </nav>
        <div className="tools">
          <button
            aria-label={search ? "Close search" : "Search"}
            onClick={() => {
              setSearch(!search);
              toggle(false);
              query("");
            }}
          >
            {search ? <X /> : <Search />}
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        {search ? (
          <input
            type="search"
            autoFocus
            aria-label="Search stories and pages"
            placeholder="Search stories and pages…"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        ) : item ? (
          <>
            <a className="back" href="/">
              <ArrowLeft size={18} /> Back to home
            </a>
            <Story item={item} />
          </>
        ) : (
          <h1 className="banner">
            <img
              fetchPriority="high"
              alt="Seth MacFarlane Unlimited"
              src={site.banner}
            />
          </h1>
        )}
        {(search || !item) && (
          <>
            <div className="section">
              <h2>
                <i>✦</i>
                {search ? "Search results" : "News & Updates"}
              </h2>
              <div className="rule" />
              {!search && (
                <label className="filter">
                  <select
                    aria-label="Filter posts"
                    value={filter}
                    onChange={(e) => change(e.target.value)}
                  >
                    <option value="">All posts</option>
                    {Array.from(new Set(posts.map((x) => x.category))).map(
                      (c) => (
                        <option key={c}>{c}</option>
                      ),
                    )}
                  </select>
                  <ChevronDown size={17} />
                </label>
              )}
            </div>
            <div className="grid">
              {visible.map((x) => (
                <a className="card" key={x.slug} href={"/" + x.slug}>
                  {x.image && (
                    <div className="photo">
                      <img
                        src={x.image}
                        alt=""
                        style={{
                          objectPosition:
                            x.image === "/dads.jpg"
                              ? "50% 74%"
                              : x.image === "/Sethisbetterthan.jpg"
                                ? "50% 28%"
                                : "center",
                        }}
                      />
                    </div>
                  )}
                  <Meta item={x} />
                  <h3>{x.title}</h3>
                  <p>{x.body}</p>
                  <strong>
                    Read more <ArrowRight size={16} />
                  </strong>
                </a>
              ))}
            </div>
            {!visible.length && <p>No results found.</p>}
          </>
        )}
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <small>Independent fan site since 2005</small>
          <div>
            {site.links.map((l, i) => (
              <a key={i} href={l.url}>
                {l.label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

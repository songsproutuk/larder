export type Route =
  | { name: "cupboard" }
  | { name: "meals" }
  | { name: "recipe"; id: string }
  | { name: "plan" }
  | { name: "shop" }
  | { name: "help" };

/** Turn a hash from the old app (`#/meals`, `#/help`, `#/recipe/id`) into a clean path. */
export function hashToPath(hash: string): string | null {
  if (!hash || hash === "#") return null;
  const raw = hash.replace(/^#/, "");
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  const [pathname] = path.split("?");
  const parts = (pathname ?? "/").split("/").filter(Boolean);
  const head = parts[0];
  if (!head || head === "meals") return "/";
  if (head === "help" || head === "how-it-works") return "/how-it-works";
  if (head === "recipe" && parts[1]) return `/recipe/${parts[1]}`;
  if (head === "cupboard" || head === "plan" || head === "shop") return `/${head}`;
  return null;
}

function stripSlash(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname || "/";
}

/** Read the address bar. A leftover hash is rewritten to the matching path without adding a new history entry. */
export function readPathname(): string {
  const legacy = hashToPath(window.location.hash);
  const pathname = stripSlash(window.location.pathname);
  const fromOldPath = pathname === "/meals" ? "/" : pathname === "/help" ? "/how-it-works" : pathname;
  const canonical = legacy ?? fromOldPath;
  if (canonical !== pathname || window.location.hash) {
    window.history.replaceState(null, "", canonical + window.location.search);
  }
  return stripSlash(window.location.pathname);
}

export function parsePath(pathname: string): Route {
  const parts = stripSlash(pathname).split("/").filter(Boolean);
  const head = parts[0];
  if (!head || head === "meals") return { name: "meals" };
  if (head === "recipe" && parts[1]) {
    return { name: "recipe", id: decodeURIComponent(parts[1]) };
  }
  if (head === "cupboard") return { name: "cupboard" };
  if (head === "plan") return { name: "plan" };
  if (head === "shop") return { name: "shop" };
  if (head === "how-it-works" || head === "help") return { name: "help" };
  return { name: "meals" };
}

export function navigate(path: string): void {
  const fromHash = path.startsWith("#") ? hashToPath(path) : null;
  const next = stripSlash(fromHash ?? (path === "/meals" || path === "/help" ? (path === "/help" ? "/how-it-works" : "/") : path));
  const current = stripSlash(window.location.pathname);
  if (current === next && !window.location.hash) return;
  window.history.pushState(null, "", next);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

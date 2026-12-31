import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

interface RouterContextValue {
  pathname: string;
  search: string;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: "/",
  search: "",
  navigate: () => {},
});

function normalizePath(raw: string): string {
  if (!raw) return "/";
  const clean = raw.split("?")[0].split("#")[0];
  if (clean.length > 1 && clean.endsWith("/")) {
    return clean.slice(0, -1);
  }
  return clean || "/";
}

function extractSearch(raw: string): string {
  const qIdx = raw.indexOf("?");
  if (qIdx === -1) return "";
  const hashIdx = raw.indexOf("#", qIdx);
  return hashIdx === -1 ? raw.slice(qIdx) : raw.slice(qIdx, hashIdx);
}

function getInitialLocation(): { pathname: string; search: string } {
  if (typeof window === "undefined") return { pathname: "/", search: "" };
  if (window.location.protocol === "file:") {
    const hashRaw = window.location.hash.replace(/^#/, "") || "/";
    return {
      pathname: normalizePath(hashRaw),
      search: extractSearch(hashRaw),
    };
  }
  return {
    pathname: normalizePath(window.location.pathname || "/"),
    search: window.location.search || "",
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(getInitialLocation);

  useEffect(() => {
    const onPop = () => {
      setLoc(getInitialLocation());
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    if (!to) return;
    if (/^https?:\/\//i.test(to) || to.startsWith("mailto:") || to.startsWith("tel:")) {
      window.open(to, "_blank", "noopener,noreferrer");
      return;
    }

    const nextPath = normalizePath(to);
    const nextSearch = extractSearch(to);

    if (window.location.protocol === "file:") {
      window.location.hash = `${nextPath}${nextSearch}`;
      setLoc({ pathname: nextPath, search: nextSearch });
      return;
    }

    const currentFull = `${normalizePath(window.location.pathname)}${window.location.search || ""}`;
    const nextFull = `${nextPath}${nextSearch}`;

    if (!opts?.replace && nextFull !== currentFull) {
      window.history.pushState({}, "", nextFull);
    } else {
      window.history.replaceState({}, "", nextFull);
    }
    setLoc({ pathname: nextPath, search: nextSearch });
  }, []);

  const value = useMemo(
    () => ({ pathname: loc.pathname, search: loc.search, navigate }),
    [loc.pathname, loc.search, navigate]
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function usePathname(): string {
  return useContext(RouterContext).pathname;
}

export function useSearch(): string {
  return useContext(RouterContext).search;
}

export function useSearchParams(): URLSearchParams {
  const search = useSearch();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useNavigate() {
  return useContext(RouterContext).navigate;
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  prefetch?: boolean;
}

export default function Link({
  href,
  onClick,
  target,
  ...rest
}: LinkProps) {
  const navigate = useNavigate();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (
      target === "_blank" ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    if (/^https?:\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("#")) {
      return;
    }
    e.preventDefault();
    navigate(href);
  };

  return <a href={href} target={target} onClick={handleClick} {...rest} />;
}

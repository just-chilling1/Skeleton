"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ArmedLink } from "../types";
import { cleanAffiliateLinks } from "../lib/affiliate-url";

interface BuilderState {
  hobby: string;
  territory: string;
  theme: string;
  armedLinks: ArmedLink[];
  selectedLinks: ArmedLink[];
  siteId: string | null;
  siteSlug: string | null;
  deployed: boolean;
}

interface BuilderContext extends BuilderState {
  sessionLoaded: boolean;
  setHobby: (value: string) => void;
  setTerritory: (value: string) => void;
  setTheme: (value: string) => void;
  saveLinks: (links: ArmedLink[]) => Promise<void>;
  selectLinks: (links: ArmedLink[]) => void;
  markDeployed: (siteId: string, slug: string) => void;
}

const initialState: BuilderState = {
  hobby: "",
  territory: "",
  theme: "editorial",
  armedLinks: [],
  selectedLinks: [],
  siteId: null,
  siteSlug: null,
  deployed: false,
};

const BlogBuilderContext = createContext<BuilderContext | null>(null);

export function BlogBuilderProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initialState);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/blog/session", { cache: "no-store" }).then((response) => response.json()).catch(() => ({})),
      fetch("/api/blog/link-vault", { cache: "no-store" }).then((response) => response.json()).catch(() => ({})),
    ]).then(([session, vault]) => {
      if (!active) return;
      const row = session.session ?? {};
      const links = Array.isArray(vault.links) ? vault.links : [];
      setState((current) => ({
        ...current,
        hobby: typeof row.hobby === "string" ? row.hobby : current.hobby,
        territory: typeof row.territory === "string" ? row.territory : current.territory,
        theme: typeof row.theme === "string" ? row.theme : current.theme,
        siteId: typeof row.site_id === "string" ? row.site_id : null,
        siteSlug: typeof row.site_slug === "string" ? row.site_slug : null,
        deployed: Boolean(row.deployed),
        armedLinks: links,
        selectedLinks: Array.isArray(row.selected_links) ? row.selected_links : links,
      }));
      setSessionLoaded(true);
    });
    return () => { active = false; };
  }, []);

  const persist = useCallback((patch: Record<string, unknown>) => {
    void fetch("/api/blog/session", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }, []);

  const setHobby = useCallback((hobby: string) => {
    setState((current) => ({ ...current, hobby }));
    persist({ hobby });
  }, [persist]);
  const setTerritory = useCallback((territory: string) => {
    setState((current) => ({ ...current, territory }));
    persist({ territory, territoryChosen: Boolean(territory.trim()) });
  }, [persist]);
  const setTheme = useCallback((theme: string) => {
    setState((current) => ({ ...current, theme }));
    persist({ theme });
  }, [persist]);
  const saveLinks = useCallback(async (links: ArmedLink[]) => {
    const cleaned = cleanAffiliateLinks(links);
    const response = await fetch("/api/blog/link-vault", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ links: cleaned }),
    });
    if (!response.ok) throw new Error("Could not save links");
    setState((current) => ({ ...current, armedLinks: cleaned }));
  }, []);
  const selectLinks = useCallback((selectedLinks: ArmedLink[]) => {
    setState((current) => ({ ...current, selectedLinks }));
    persist({ selected_links: selectedLinks, links_armed: selectedLinks.length > 0 });
  }, [persist]);
  const markDeployed = useCallback((siteId: string, siteSlug: string) => {
    setState((current) => ({ ...current, siteId, siteSlug, deployed: true }));
    persist({ siteId, siteSlug, deployed: true, step: 3 });
  }, [persist]);

  return <BlogBuilderContext.Provider value={{ ...state, sessionLoaded, setHobby, setTerritory, setTheme, saveLinks, selectLinks, markDeployed }}>{children}</BlogBuilderContext.Provider>;
}

export function useBlogBuilder() {
  const context = useContext(BlogBuilderContext);
  if (!context) throw new Error("useBlogBuilder must be used within BlogBuilderProvider");
  return context;
}


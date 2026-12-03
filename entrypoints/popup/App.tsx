import { useEffect, useState } from "react";
import { runItem, siteForUrl, sitesItem, versionsItem, waitingItem } from "@/lib/store";
import { useStored } from "@/lib/use-stored";
import { currentTab } from "@/lib/tab";
import Start from "./views/Start";
import Home from "./views/Home";
import AddSite from "./views/AddSite";
import SiteDetail from "./views/SiteDetail";
import History from "./views/History";

export type Tab = Awaited<ReturnType<typeof currentTab>>;
export type View = { name: "home" } | { name: "add" } | { name: "history" } | { name: "site"; id: string };

export default function App() {
  const versions = useStored(versionsItem);
  const sites = useStored(sitesItem);
  const waiting = useStored(waitingItem);
  const run = useStored(runItem);
  const [tab, setTab] = useState<Tab>();
  const [view, setView] = useState<View>({ name: "home" });

  useEffect(() => {
    currentTab().then(setTab);
  }, []);

  if (versions === undefined || sites === undefined || waiting === undefined || run === undefined) return null;

  const latest = versions.at(-1);
  if (!latest) return <Start />;

  const home = () => setView({ name: "home" });
  const here = siteForUrl(sites, tab?.url);

  switch (view.name) {
    case "add":
      return <AddSite tab={tab} latest={latest} onDone={home} />;
    case "history":
      return <History versions={versions} onBack={home} />;
    case "site": {
      const site = sites.find((s) => s.id === view.id);
      if (!site) return null;
      return <SiteDetail site={site} latest={latest} onBack={home} />;
    }
    default:
      return (
        <Home
          latest={latest}
          sites={sites}
          here={here}
          tab={tab}
          waiting={waiting}
          run={run}
          onAdd={() => setView({ name: "add" })}
          onHistory={() => setView({ name: "history" })}
          onSite={(id) => setView({ name: "site", id })}
        />
      );
  }
}

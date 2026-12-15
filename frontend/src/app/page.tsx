"use client";

import useSWR from "swr";
import { API_BASE, fetcher } from "@/lib/api";
import type {
  GliCurrent,
  GliComponent,
  PrivateSectorCurrent,
  PrivateSectorComponent,
  DataFreshness,
} from "@/lib/types";
import GliHeroCard from "@/components/GliHeroCard";
import CycleGauge from "@/components/CycleGauge";
import GliChart from "@/components/GliChart";
import StackedLiquidityChart from "@/components/StackedLiquidityChart";
import FedBalanceSheetCard from "@/components/FedBalanceSheetCard";
import ComponentsTable from "@/components/ComponentsTable";
import FedRrpCard from "@/components/FedRrpCard";
import TpslHeroCard from "@/components/TpslHeroCard";
import TpslChart from "@/components/TpslChart";
import PrivateSectorTable from "@/components/PrivateSectorTable";
import FreshnessBadge from "@/components/FreshnessBadge";

function SectionHeader({
  title,
  lastUpdated,
}: {
  title: string;
  lastUpdated?: string | null;
}) {
  return (
    <div className="flex items-center gap-3 pt-4">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
        {title}
      </h2>
      {lastUpdated && <FreshnessBadge lastUpdated={lastUpdated} />}
      <div className="flex-1 h-px bg-white/5" />
    </div>
  );
}

const CAPABILITIES = [
  "Central-bank balance sheets",
  "Private-sector liquidity",
  "Public FRED data",
  "Cycle & momentum analysis",
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Aggregate",
    body: "Pull balance-sheet and liquidity series from public FRED releases across major central banks.",
  },
  {
    step: "02",
    title: "Index",
    body: "Combine the sources into a single Global Liquidity Index, normalized to USD trillions.",
  },
  {
    step: "03",
    title: "Analyze",
    body: "Read momentum, cycle phase, and how liquidity correlates with major asset classes.",
  },
];

function Hero() {
  return (
    <section className="pt-10 pb-2">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-bright">
        Global macro liquidity, in one view
      </p>
      <h1 className="font-display mt-4 max-w-3xl text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-white">
        Track the global liquidity cycle as it moves.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
        The Global Liquidity Tracker aggregates central-bank balance sheets and
        private-sector liquidity into a single index, built on Michael
        Howell&rsquo;s <span className="text-slate-300">Capital Wars</span>{" "}
        framework and sourced from public FRED data.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
        <a
          href="#dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-accent-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/50"
        >
          View the live index
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </a>
        <span className="text-xs text-slate-500">
          Live data refreshes automatically &middot; no account required
        </span>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {CAPABILITIES.map((cap) => (
          <span
            key={cap}
            className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-300"
          >
            {cap}
          </span>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {HOW_IT_WORKS.map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-white/5 bg-slate-900/50 p-5"
          >
            <span className="font-mono text-xs font-semibold text-accent-bright">
              {item.step}
            </span>
            <h3 className="font-display mt-2 text-base font-semibold text-white">
              {item.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { data: current } = useSWR<GliCurrent>(
    `${API_BASE}/gli/current`,
    fetcher,
    { refreshInterval: 60_000 }
  );
  const { data: components } = useSWR<GliComponent[]>(
    `${API_BASE}/gli/components`,
    fetcher
  );
  const { data: psCurrent } = useSWR<PrivateSectorCurrent>(
    `${API_BASE}/private-sector/current`,
    fetcher
  );
  const { data: psComponents } = useSWR<PrivateSectorComponent[]>(
    `${API_BASE}/private-sector/components`,
    fetcher
  );
  const { data: freshness } = useSWR<DataFreshness>(
    `${API_BASE}/data/freshness`,
    fetcher
  );

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-7xl px-6 pb-12">
        <Hero />

        {/* GLI Hero + Cycle Gauge */}
        <div id="dashboard" className="scroll-mt-20 space-y-6 pt-8">
        <SectionHeader
          title="Global Liquidity Index"
          lastUpdated={freshness?.gli}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <GliHeroCard data={current} />
          </div>
          <CycleGauge />
        </div>

        {/* GLI Chart + Stacked Chart + Fed Balance Sheet + Central Bank Table */}
        <GliChart />
        <StackedLiquidityChart />
        <FedBalanceSheetCard />
        <ComponentsTable data={components} />

        {/* Fed RRP Facility */}
        <SectionHeader title="Fed Reverse Repo (RRP) Facility" />
        <FedRrpCard />

        {/* Private Sector Liquidity */}
        <SectionHeader
          title="Private Sector Liquidity"
          lastUpdated={freshness?.private_sector}
        />
        <TpslHeroCard data={psCurrent} />
        <TpslChart />
        <PrivateSectorTable data={psComponents} />
        </div>
      </main>
    </div>
  );
}

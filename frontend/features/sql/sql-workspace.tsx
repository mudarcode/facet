"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Play, ListTree } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { api, ApiError } from "@/lib/api";
import type { QueryResult } from "@/lib/types";
import { useDatasets } from "@/features/datasets/hooks";
import { SqlEditor } from "./sql-editor";
import { useSplit } from "./split-handle";
import { ResultsPanel, type RunState } from "./results-panel";
import { SidePanel } from "./side-panel";
import { SqlToolbarExtras } from "./toolbar-extras";

const DRAFT_KEY = "facet-sql-draft";
const PAGE = 100;

function readDraft(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

const STARTER = "-- Write DuckDB SQL against your datasets.\n-- Ctrl/⌘ + Enter to run.\nSELECT 42 AS answer";

/** Initial editor content: ?dataset= deep link > ?sql= > saved draft > starter query. */
function initialSql(params: URLSearchParams | { get(k: string): string | null }): string {
  const ds = params.get("dataset");
  if (ds) return `SELECT *\nFROM ${ds}\nLIMIT 100`;
  return params.get("sql") ?? readDraft() ?? STARTER;
}

export function SqlWorkspace() {
  const params = useSearchParams();
  const { data: datasets } = useDatasets();
  const paramKey = params.toString();
  const [sql, setSql] = useState(() => initialSql(params));
  const [seenParams, setSeenParams] = useState(paramKey);
  if (seenParams !== paramKey) {
    // A deep link (?dataset= / ?sql=) replaces the editor content.
    setSeenParams(paramKey);
    setSql(initialSql(params));
  }
  const [state, setState] = useState<RunState>({ status: "idle" });
  const [plan, setPlan] = useState<string | null>(null);
  const [savedQueryId, setSavedQueryId] = useState<string | null>(null);
  // ?saved=<id> opens a saved query once the list has loaded (derived state, no effect).
  const savedParam = params.get("saved");
  const savedList = useQuery({ queryKey: ["saved-queries"], queryFn: () => api.savedQueries(), enabled: !!savedParam });
  const [appliedSaved, setAppliedSaved] = useState<string | null>(null);
  if (savedParam && appliedSaved !== savedParam && savedList.data) {
    setAppliedSaved(savedParam);
    const q = savedList.data.items.find((x) => x.id === savedParam);
    if (q) {
      setSql(q.sql);
      setSavedQueryId(q.id);
    }
  }
  const [lastSql, setLastSql] = useState("");
  const { paneProps, handleProps } = useSplit();

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, sql);
      } catch {
        /* ignore */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [sql]);

  const ready = useMemo(() => (datasets?.items ?? []).filter((d) => d.status === "ready"), [datasets]);
  const schema = useMemo(
    () => Object.fromEntries(ready.map((d) => [d.sql_name, (d.current_version?.columns ?? []).map((c) => c.name)])),
    [ready],
  );

  const run = useCallback(
    async (offset = 0, text?: string) => {
      const q = (text ?? sql).trim();
      if (!q) return;
      setLastSql(q);
      setPlan(null);
      setState((s) => ({ status: "running", previous: s.status === "success" ? s.result : s.status === "running" ? s.previous : undefined }));
      const started = performance.now();
      try {
        const result: QueryResult = await api.execute(q, offset, PAGE, {
          saved_query_id: savedQueryId ?? undefined,
          record_history: offset === 0,
        });
        setState({ status: "success", result, roundTripMs: performance.now() - started });
      } catch (e) {
        const err = e instanceof ApiError ? e : new ApiError(0, "unknown", String(e));
        setState({ status: "error", error: err, roundTripMs: performance.now() - started });
      }
    },
    [sql, savedQueryId],
  );

  const explain = useMutation({
    mutationFn: () => api.explain(sql),
    onSuccess: (r) => setPlan(r.plan),
    onError: (e) => setState({ status: "error", error: e as ApiError }),
  });

  const runCurrent = useCallback(() => void run(0), [run]);

  return (
    <>
      <PageHeader
        title="SQL workspace"
        description="Read-only DuckDB SQL over your datasets, sandboxed per query"
        actions={
          <>
            <SqlToolbarExtras
              sql={sql}
              savedQueryId={savedQueryId}
              onSaved={(id) => setSavedQueryId(id)}
              lastResult={state.status === "success" ? state.result : null}
              lastSql={lastSql}
            />
            <Tooltip content="Show the DuckDB query plan">
              <Button variant="outline" onClick={() => explain.mutate()} loading={explain.isPending} icon={<ListTree />}>
                Explain
              </Button>
            </Tooltip>
            <Tooltip content="Run (Ctrl/⌘ + Enter)">
              <Button variant="primary" onClick={runCurrent} loading={state.status === "running"} icon={<Play />} data-testid="run-query">
                Run
              </Button>
            </Tooltip>
          </>
        }
      />
      <div className="flex min-h-0 flex-1">
        <SidePanel
          datasets={ready}
          onInsert={(text) => setSql((s) => (s.trim() ? `${s}${s.endsWith("\n") ? "" : "\n"}${text}` : text))}
          onOpen={(q, id) => {
            setSql(q);
            setSavedQueryId(id ?? null);
          }}
          activeSavedId={savedQueryId}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <div {...paneProps} className="min-h-0 shrink-0 overflow-hidden border-b border-border data-settling:transition-[height] data-settling:duration-250 data-settling:ease-out">
            <SqlEditor value={sql} onChange={setSql} onRun={runCurrent} schema={schema} />
          </div>
          {/* 16px of grab area around a thin grip, straddling the border. */}
          <div {...handleProps} className="group relative z-10 -my-2 grid h-4 shrink-0 cursor-row-resize touch-none place-items-center outline-none select-none">
            <span className="h-1 w-10 rounded-full bg-border-strong transition-[background-color,scale] duration-150 ease-out group-hover:scale-x-125 group-hover:bg-accent group-focus-visible:bg-accent group-focus-visible:ring-3 group-focus-visible:ring-[var(--ring)] group-data-dragging:scale-x-125 group-data-dragging:bg-accent" />
          </div>
          <ResultsPanel state={state} plan={plan} onPage={(o) => run(o, lastSql)} pageSize={PAGE} onClosePlan={() => setPlan(null)} />
        </div>
      </div>
    </>
  );
}

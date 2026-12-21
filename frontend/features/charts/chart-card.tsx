"use client";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ErrorBanner, Skeleton } from "@/components/ui/feedback";
import { api, ApiError } from "@/lib/api";
import type { Chart, Condition } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChartView } from "./chart-view";

export const chartDataKey = (chart: Chart, filters: Condition[] = []) => ["chart-data", chart.id, chart.updated_at, filters];

/** Live rendering of a saved chart (data aggregated server-side), optionally narrowed by filters. */
export function SavedChartBody({ chart, filters = [] }: { chart: Chart; filters?: Condition[] }) {
  const data = useQuery({
    queryKey: chartDataKey(chart, filters),
    queryFn: () => api.chartData(chart.id, filters),
    retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2,
    staleTime: 30_000,
    // Changing a filter dims the current chart instead of blanking it.
    placeholderData: keepPreviousData,
  });
  // Draw the chart in only if it had to load; cached charts are simply there.
  const [reveal] = useState(!data.data);
  if (data.error) return <ErrorBanner message={(data.error as Error).message} className="m-1" />;
  if (!data.data) return <Skeleton className="h-full w-full" />;
  return (
    <div className={cn("h-full transition-opacity duration-150", data.isPlaceholderData && "opacity-50 delay-120", reveal && "reveal-x")}>
      <ChartView data={data.data} spec={chart.spec} />
    </div>
  );
}

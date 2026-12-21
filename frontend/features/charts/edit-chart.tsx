"use client";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { ErrorBanner, Skeleton } from "@/components/ui/feedback";
import { buttonClasses } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Chart } from "@/lib/types";
import { freshListItem } from "@/lib/query";
import { ChartBuilder } from "./chart-builder";

export function EditChart({ id }: { id: string }) {
  const qc = useQueryClient();
  const chart = useQuery({
    queryKey: ["charts", id],
    queryFn: () => api.chart(id),
    // Opening from the list shows the chart at once, which also lets its card expand into this page.
    ...freshListItem<Chart[], Chart>(qc, ["charts"], (list) => list.find((c) => c.id === id)),
  });
  if (chart.error)
    return (
      <>
        <PageHeader title="Chart" />
        <div className="p-5">
          <ErrorBanner
            message={(chart.error as Error).message}
            action={
              <Link href="/charts" className={buttonClasses({ size: "sm" })}>
                All charts
              </Link>
            }
          />
        </div>
      </>
    );
  if (!chart.data)
    return (
      <>
        <PageHeader breadcrumb="Charts" title={<Skeleton className="my-0.5 h-5 w-48" />} />
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row" role="status" aria-label="Loading chart">
          <div className="w-full shrink-0 space-y-5 border-b border-border bg-surface p-4 lg:w-80 lg:border-r lg:border-b-0">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
          <div className="flex min-h-[420px] flex-1 flex-col p-4 pt-15">
            <Card className="flex-1 p-4">
              <Skeleton className="h-full" />
            </Card>
          </div>
        </div>
      </>
    );
  // Keyed so that a refetch of a different chart remounts the builder with fresh state.
  return <ChartBuilder key={chart.data.id} chart={chart.data} />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getRepository } from "@/lib/db/repository";
import { SignInCard } from "@/components/console/sign-in-card";

export const metadata: Metadata = { title: "Deployment details", robots: { index: false, follow: false } };

async function DeploymentDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return (
      <div className="mx-auto max-w-md py-12">
        <SignInCard />
      </div>
    );
  }

  const { id } = await params;
  const repo = getRepository();
  const deployments = await repo.listDeployments(session.tenantId);
  const item = deployments.find((d) => d.id === id);

  if (!item) {
    notFound();
  }

  return (
    <article className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-mono text-neutral-400">Deployment {item.id}</p>
          <h1 className="text-2xl font-bold">{item.name}</h1>
        </div>
        <Link href="/dashboard" className="text-sm underline">
          Back to Dashboard
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-neutral-800 p-5 text-sm">
        <div>
          <dt className="text-neutral-400">Slug</dt>
          <dd className="font-mono">{item.slug}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Status</dt>
          <dd className="font-mono">{item.status}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Region</dt>
          <dd className="font-mono">{item.region}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Image</dt>
          <dd className="font-mono">{item.image}</dd>
        </div>
      </dl>
    </article>
  );
}


export default function DashboardDeploymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="mono text-xs">Loading deployment…</p>}>
      <DeploymentDetail params={params} />
    </Suspense>
  );
}

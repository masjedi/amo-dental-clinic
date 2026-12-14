import { Link, useForm, usePoll } from "@inertiajs/react";
import { Check, EyeOff, RefreshCw, Star, X } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, primaryButton } from "../../components/admin/styles";

const path = "/admin/google-reviews";
const statuses = {
  pending: { label: "Pending", style: "bg-amber-50 text-amber-800 dark:bg-amber-300/10 dark:text-amber-200" },
  approved: { label: "Approved", style: "bg-emerald-50 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200" },
  rejected: { label: "Rejected", style: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200" },
};
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Kabul" });
const syncFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kabul" });

function ReviewUpdates() {
  usePoll(30000, { only: ["reviews", "counts", "syncedAt", "configured", "missingSettings"] },
    { background: "pause", mode: "rest" });
  return null;
}

function ReviewText({ review }) {
  return (
    <div className="min-w-44 space-y-1">
      <div className="flex items-center gap-1.5">
        <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
        {review.rating} / 5
      </div>
      {review.comment
        ? <p dir="auto" className="whitespace-pre-wrap text-start wrap-anywhere">{review.comment}</p>
        : <p className="text-slate-500 dark:text-slate-400">Rating only</p>}
    </div>
  );
}

export default function GoogleReviews({ configured, missingSettings, reviews, filter, counts, syncedAt }) {
  const [selection, setSelection] = useState(null);
  const sync = useForm({});
  const decision = useForm({});
  const busy = sync.processing || decision.processing;
  const total = Object.values(counts).reduce((sum, count) => sum + Number(count), 0);

  function moderate(review, status) {
    decision.transform(() => ({ status, revision: review.revision }));
    decision.patch(path + "/" + review.id, {
      preserveScroll: true,
      onFinish: () => setSelection(null),
    });
  }

  const columns = [
    {
      key: "name",
      label: "Reviewer",
      render: (review) => (
        <div className="min-w-28 space-y-1">
          <bdi className="wrap-anywhere">{review.name || "Anonymous"}</bdi>
          <p className="text-xs text-slate-500 dark:text-slate-400">{dateFormat.format(new Date(review.postedAt))}</p>
        </div>
      ),
    },
    {
      key: "comment",
      label: "Google review",
      render: (review) => (
        <div className="max-h-32 overflow-y-auto pe-2">
          <ReviewText review={review} />
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => (
        <span className={"inline-flex rounded-full px-2.5 py-1 text-xs " + statuses[status].style}>
          {statuses[status].label}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Website visibility",
      align: "end",
      render: (review) => (
        <div className="flex flex-wrap justify-end gap-2 whitespace-nowrap xl:flex-nowrap">
          {review.status !== "approved" && (
            <button type="button" className={primaryButton} disabled={busy} onClick={() => setSelection(review)}>
              <Check className="size-4" aria-hidden="true" /> Approve
            </button>
          )}
          {review.status !== "rejected" && (
            <button type="button" className={button} disabled={busy} onClick={() => moderate(review, "rejected")}>
              {review.status === "approved"
                ? <><EyeOff className="size-4" aria-hidden="true" /> Unpublish</>
                : <><X className="size-4" aria-hidden="true" /> Reject</>}
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      {configured && !selection && !busy && <ReviewUpdates />}
      <FormErrorList errors={{ ...sync.errors, ...decision.errors }} />
      {configured && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Filter Google reviews" className="flex flex-wrap gap-2">
            {[null, ...Object.keys(statuses)].map((key) => (
              <Link
                key={key || "all"}
                href={key ? path + "?status=" + key : path}
                aria-current={filter === key ? "page" : undefined}
                className={filter === key ? primaryButton : button}
              >
                {key ? statuses[key].label : "All"} <span className="tabular-nums">{key ? counts[key] ?? 0 : total}</span>
              </Link>
            ))}
          </nav>
          {syncedAt && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Last synced {syncFormat.format(new Date(syncedAt))} (Kabul)
            </p>
          )}
        </div>
      )}
      <DataTable
        title="Google Reviews"
        columns={columns}
        rows={reviews.data}
        actions={configured && (
          <button
            type="button"
            className={button}
            disabled={busy}
            onClick={() => {
              decision.clearErrors();
              sync.post(path + "/sync");
            }}
          >
            <RefreshCw className={sync.processing ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
            {sync.processing ? "Syncing…" : "Sync reviews"}
          </button>
        )}
        emptyMessage={configured
          ? filter ? "No reviews match this filter." : "New Google reviews will appear here automatically as Pending."
          : (
            <div className="mx-auto max-w-lg space-y-3 text-balance">
              <p className="font-medium text-slate-800 dark:text-white">Connect the clinic’s Google Business Profile</p>
              <p>Connect the profile and run the server scheduler to receive new reviews automatically. Only approved reviews appear on the website.</p>
              <details>
                <summary className="cursor-pointer text-[#5651a2] dark:text-[#6fd3c1]">Server setup</summary>
                <p className="mt-3">Set the missing or invalid values on the server. See Google Reviews in the project README.</p>
                <ul className="mt-2 space-y-1 font-mono text-xs">
                  {missingSettings.map((key) => <li key={key}>{key}</li>)}
                </ul>
              </details>
            </div>
          )}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Only approved reviews appear on the website. Your decisions do not change Google Maps.
        </p>
        {(reviews.prev_page_url || reviews.next_page_url) && (
          <div className="flex items-center gap-2">
            {reviews.prev_page_url && <Link href={reviews.prev_page_url} className={button}>Newer</Link>}
            {reviews.next_page_url && <Link href={reviews.next_page_url} className={button}>Older</Link>}
          </div>
        )}
      </div>
      {selection && (
        <Dialog title="Publish this Google review?" onClose={() => setSelection(null)} busy={decision.processing}>
          <div className="space-y-4 text-sm">
            <p><bdi>{selection.name || "Anonymous"}</bdi> · {dateFormat.format(new Date(selection.postedAt))}</p>
            <ReviewText review={selection} />
            <p className="text-slate-600 dark:text-slate-300">
              Check for sensitive patient details before publishing this review on the clinic homepage.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={button} disabled={decision.processing} onClick={() => setSelection(null)}>Cancel</button>
              <button type="button" className={primaryButton} disabled={decision.processing} onClick={() => moderate(selection, "approved")}>
                {decision.processing ? "Publishing…" : "Approve and publish"}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </AdminLayout>
  );
}

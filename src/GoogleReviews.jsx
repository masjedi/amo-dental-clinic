import { ArrowUpRight, Quote, Star, UserRound } from "lucide-react";
import { useState } from "react";

const action = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5";

export function WriteGoogleReview({ href, label }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="clinic-secondary"
    >
      <Star className="size-[18px] shrink-0 fill-current text-[var(--accent)]" aria-hidden="true" />
      {label}
      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
    </a>
  );
}

function ReviewCard({ review, copy, dateFormat }) {
  const [expanded, setExpanded] = useState(false);
  const long = review.comment?.length > 225 || review.comment?.split("\n").length > 5;

  return (
    <article className="review-card min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7">
      <header className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--mist)] text-lg font-bold text-[var(--accent)]">
          {review.name ? <span aria-hidden="true">{Array.from(review.name)[0]}</span> : <UserRound className="size-5" aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold wrap-anywhere"><bdi>{review.name || copy.anonymous}</bdi></h3>
          <time dateTime={review.postedAt} className="text-sm text-[var(--muted)]">
            {dateFormat.format(new Date(review.postedAt))}
          </time>
        </div>
        <Quote className="ms-auto size-7 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      </header>
      <div className="mt-5 flex gap-1" role="img" aria-label={review.rating + " / 5"}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            aria-hidden="true"
            className={value <= review.rating ? "size-4 fill-current text-[var(--accent)]" : "size-4 text-[var(--muted)]"}
          />
        ))}
      </div>
      <p
        dir="auto"
        className={"mt-4 text-start leading-7 whitespace-pre-wrap wrap-anywhere " + (long && !expanded ? "line-clamp-5" : "")}
      >
        {review.comment || copy.ratingOnly}
      </p>
      {long && (
        <button
          type="button"
          className="mt-2 text-sm font-bold text-[var(--accent)] hover:underline"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? copy.less : copy.more}
        </button>
      )}
    </article>
  );
}

export default function GoogleReviews({ reviews, copy, language }) {
  const [items, setItems] = useState(reviews.items);
  const [nextPage, setNextPage] = useState(reviews.nextPage);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const locale = language === "en" ? "en-GB" : language + "-AF";
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Kabul" });

  async function loadMore() {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch("/google-reviews?page=" + nextPage, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error();
      const page = await response.json();
      setItems((current) => [...current, ...page.items.filter((review) => !current.some((item) => item.id === review.id))]);
      setNextPage(page.nextPage);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  const columns = items.length === 1 ? "max-w-xl" : items.length === 2 ? "max-w-4xl md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <div className={"mx-auto mt-10 grid gap-5 " + columns} aria-live="polite">
        {items.map((review) => <ReviewCard key={review.id} review={review} copy={copy} dateFormat={dateFormat} />)}
      </div>
      {failed && <p role="alert" className="mt-5 text-center text-sm clinic-alert">{copy.error}</p>}
      {nextPage && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="px-4 py-2 text-sm font-bold text-[var(--accent)] underline underline-offset-4 disabled:opacity-60"
          >
            {loading ? copy.loading : copy.load}
          </button>
        </div>
      )}
      {(reviews.readUrl || reviews.writeUrl) && (
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {reviews.readUrl && (
            <a href={reviews.readUrl} target="_blank" rel="noreferrer" className={action + " border border-[var(--line)]"}>
              {copy.read} <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}
          <WriteGoogleReview href={reviews.writeUrl} label={copy.write} />
        </div>
      )}
    </>
  );
}

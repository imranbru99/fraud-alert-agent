import Link from "next/link";
import { badgeClass, labelize } from "@/lib/labels";
import { noticeText } from "@/lib/notices";
import { buttonSecondary } from "@/lib/styles";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-[#c1121f] pb-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  const noticeMessage = noticeText(notice);
  const errorMessage = noticeText(error) ?? (error && !noticeText(error) ? undefined : error);
  const message = errorMessage || noticeMessage;
  if (!message) return null;
  const tone = errorMessage ? "border-[#c1121f] bg-[#fde8e8] text-[#7f1d1d]" : "border-black bg-white text-ink";
  return (
    <div role="status" className={`border px-4 py-3 text-sm ${tone}`}>
      {message}
    </div>
  );
}

export function Disclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <p className="border border-black border-l-[3px] border-l-[#c1121f] bg-surface px-4 py-3 text-sm leading-6 text-ink dark:border-[#ff3b30]">
      {children ??
        "Hold Card is a personal response log. It records an alert the bank already sent. It does not call the bank, freeze a card, file a dispute, or explain how to commit fraud."}
    </p>
  );
}

export function EmptyState({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className="border border-dashed border-black bg-surface px-6 py-10 text-center dark:border-[#ff3b30]">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{body}</p>
      {href && action ? (
        <Link href={href} className={`${buttonSecondary} mt-4`}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function Badge({ value }: { value: string }) {
  return <span className={`inline-flex px-2.5 py-1 text-xs font-semibold ${badgeClass(value)}`}>{labelize(value)}</span>;
}

export function Pager({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-sm">
      <p className="text-muted">
        Page {page} of {pages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={buttonSecondary}>
            Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link href={hrefFor(page + 1)} className={buttonSecondary}>
            Next
          </Link>
        ) : null}
      </div>
    </div>
  );
}

import { PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/session";
import { buttonSecondary, cardClass } from "@/lib/styles";

const files = [
  { href: "/api/export/alerts", title: "Alerts", body: "Merchant, cents, channel, bank, card label, last four, reference, and status. A personal desk downloads only its own rows." },
  { href: "/api/export/checklist", title: "Checklist", body: "The three codes and whether each row is done. Staff download every account. A personal desk downloads its own." },
  { href: "/api/export/users", title: "People", body: "Name, email, city, and roles. Password hashes are never included. Requires users.read." },
];

export default async function ExportPage() {
  await requirePermission("export.read");
  return (
    <div className="grid gap-6">
      <PageHeader title="CSV" description="Downloads are generated from SQLite when you click. Cells that start with a formula character are prefixed so a spreadsheet does not execute them." />
      <ul className="grid gap-4 md:grid-cols-3">
        {files.map((file) => (
          <li key={file.href} className={cardClass}>
            <h2 className="text-2xl font-semibold">{file.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{file.body}</p>
            <a href={file.href} className={`${buttonSecondary} mt-4`}>Download</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

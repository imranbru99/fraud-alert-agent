import { loadEnv } from "../src/lib/load-env";

loadEnv();

const journal = [
  {
    title: "What to write down after a bank alert",
    slug: "what-to-write-down",
    excerpt: "The useful record is the merchant, the amount in cents, the channel, and the reference the bank already printed.",
    content: `A bank alert is easy to lose once the notification shade closes. The merchant name and the amount are the parts you will need when you call.

## Keep the amount in cents

Hold Card stores 8640 for a charge of 86.40 dollars. Cents avoid a rounded dollar that no longer matches the alert.

## Name the channel

Text, email, bank app, phone, letter, or push. The channel is how the bank already reached you. Recording it does not send a new message.

## Leave the full number out

A card nickname and four digits are enough to tell two cards apart. A full card number, a PIN, and a one-time code do not belong in the notes.

This note is about record-keeping. It is not a set of instructions for moving money.`,
  },
  {
    title: "Why the checklist stays at three steps",
    slug: "three-checklist-steps",
    excerpt: "Called the bank, card frozen, and dispute opened are the follow-ups the account holder handles with the bank.",
    content: `The ALERT_OPEN job writes three rows and then stops. It does not call anyone.

## Called the bank

This row means you used the number on the card or inside the bank app. Hold Card does not dial and does not supply a script.

## Card frozen

This row means the bank froze or locked the card after you asked. The red line on the screen is a visual rule, not a freeze.

## Dispute opened

This row means you opened the bank dispute for the charge they already flagged. The desk stores your note. The bank still owns the case.

When all three are marked done, the alert status becomes closed.`,
  },
  {
    title: "What this desk will not store",
    slug: "what-the-desk-will-not-store",
    excerpt: "Photos of cards, full numbers, and bank passwords stay out of the log.",
    content: `The media library is a list of file names and short descriptions. It is not a place to upload the front of a card.

## Rejected numbers

If a field contains a long run of digits, the save is refused. Four digits are allowed only in the last-four field.

## No outbound messages

Notifications stay inside the app. The contact form writes a row in SQLite. Neither path emails the bank or a card issuer.

Use the bank that already sent the alert when you need a person on the phone.`,
  },
];

async function main() {
  const { prisma } = await import("../src/lib/db");
  const { hashPassword } = await import("../src/lib/password");
  const { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } = await import("../src/lib/permissions");
  const { addDays, todayUtc } = await import("../src/lib/dates");
  const { FLAG_CHECKLIST, JOB_ALERT_OPEN } = await import("../src/lib/constants");
  const { enqueueJob, processDueJobs } = await import("../src/lib/jobs");

  await prisma.checklistItem.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.job.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  const permissionRows = await Promise.all(
    PERMISSIONS.map((item) => prisma.permission.create({ data: { key: item.key, description: item.description } })),
  );
  const permissionId = new Map(permissionRows.map((row) => [row.key, row.id]));
  const link = (keys: readonly string[]) => keys.map((key) => ({ permissionId: permissionId.get(key)! }));
  const allKeys = PERMISSIONS.map((item) => item.key);
  const staffKeys = allKeys.filter((key) => !STAFF_EXCLUDED.includes(key));

  const [adminRole, staffRole, userRole] = await Promise.all([
    prisma.role.create({
      data: { name: "ADMIN", description: "Full console, including roles and account deletion.", system: true, permissions: { create: link(allKeys) } },
    }),
    prisma.role.create({
      data: { name: "STAFF", description: "Console access. Cannot edit roles or delete people.", system: true, permissions: { create: link(staffKeys) } },
    }),
    prisma.role.create({
      data: { name: "USER", description: "Personal desk for bank alerts and the response checklist.", system: true, permissions: { create: link(USER_PERMISSIONS) } },
    }),
  ]);

  const [adminHash, staffHash, userHash] = await Promise.all([
    hashPassword("Admin12345!"),
    hashPassword("Staff12345!"),
    hashPassword("User12345!"),
  ]);

  const admin = await prisma.user.create({
    data: { name: "Desk Admin", email: "admin@holdcard.test", city: "Portland", passwordHash: adminHash, roles: { create: { roleId: adminRole.id } } },
  });
  await prisma.user.create({
    data: { name: "Lane Steward", email: "staff@holdcard.test", city: "Tacoma", passwordHash: staffHash, roles: { create: { roleId: staffRole.id } } },
  });
  const holder = await prisma.user.create({
    data: { name: "Mira Calder", email: "user@holdcard.test", city: "Bend", passwordHash: userHash, roles: { create: { roleId: userRole.id } } },
  });

  await prisma.setting.createMany({
    data: [
      { key: FLAG_CHECKLIST, value: "true", label: "Write the three checklist rows" },
      { key: "supportEmail", value: "me@imrandev.bd", label: "Support email shown in the console" },
      { key: "deskNote", value: "Mark a checklist row only after you have done that step with the bank.", label: "Note shown on the desk" },
    ],
  });

  const today = todayUtc();
  const harbor = await prisma.alert.create({
    data: {
      userId: holder.id,
      merchant: "Harbor Market",
      amountCents: 8640,
      channel: "SMS",
      receivedOn: addDays(today, -6),
      bankName: "Cedar and Pine Bank",
      cardLabel: "Everyday debit",
      lastFour: "4412",
      referenceCode: "ALR-18442",
      notes: "Text arrived Saturday morning. I called the number on the card the same day.",
      status: "LOGGED",
    },
  });
  const transit = await prisma.alert.create({
    data: {
      userId: holder.id,
      merchant: "Northline Transit",
      amountCents: 21400,
      channel: "EMAIL",
      receivedOn: addDays(today, -1),
      bankName: "Cedar and Pine Bank",
      cardLabel: "Travel card",
      lastFour: "9088",
      referenceCode: "ALR-19017",
      notes: "Email from the bank listed a transit charge I do not recognize. Checklist is still open.",
      status: "LOGGED",
    },
  });

  await enqueueJob(JOB_ALERT_OPEN, { alertId: harbor.id });
  await enqueueJob(JOB_ALERT_OPEN, { alertId: transit.id });
  await processDueJobs();

  const now = new Date();
  await prisma.checklistItem.updateMany({
    where: { alertId: harbor.id },
    data: { done: true, doneAt: now, note: "Completed with the bank." },
  });
  await prisma.alert.update({ where: { id: harbor.id }, data: { status: "CLOSED" } });

  await prisma.notification.create({
    data: {
      userId: holder.id,
      type: "CHECKLIST_DONE",
      title: "Response complete for Harbor Market",
      body: "Called the bank, card frozen, and dispute opened are all marked done.",
      href: `/alerts/${harbor.id}`,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      { actorId: holder.id, action: "CREATE", entity: "Alert", entityId: harbor.id, summary: "Logged a bank alert from Harbor Market for 8640 cents." },
      { actorId: holder.id, action: "UPDATE", entity: "ChecklistItem", entityId: harbor.id, summary: "Marked the Harbor Market checklist complete." },
      { actorId: holder.id, action: "CREATE", entity: "Alert", entityId: transit.id, summary: "Logged a bank alert from Northline Transit for 21400 cents." },
    ],
  });

  for (const post of journal) {
    await prisma.blogPost.create({
      data: { ...post, published: true, publishedAt: today, authorId: admin.id },
    });
  }

  await prisma.testimonial.createMany({
    data: [
      { name: "Mira Calder", roleTitle: "Account holder, Bend", quote: "I kept the Harbor Market text next to the three steps so I could see that the bank call, the freeze, and the dispute were all done.", sortOrder: 0 },
      { name: "Owen Pell", roleTitle: "Household bookkeeper, Portland", quote: "The amount stays in cents, so the row matches the alert instead of a rounded dollar.", sortOrder: 1 },
      { name: "Lane Steward", roleTitle: "Desk steward, Tacoma", quote: "I can review an alert in the console without being able to delete the account or rewrite roles.", sortOrder: 2 },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      { name: "Ledger", monthlyPriceCents: 0, description: "One person, local SQLite, and the three-step checklist.", features: "Unlimited alerts on this install\nCSV of your own rows\nIn-app notes", sortOrder: 0, active: true },
      { name: "Desk", monthlyPriceCents: 800, description: "A household log with the same response checklist and a highlighted home card.", features: "Shared reading of the journal\nChecklist progress on the dashboard\nChannel chart", highlighted: true, sortOrder: 1, active: true },
      { name: "Console", monthlyPriceCents: 2400, description: "Staff review for a credit-union education desk. Roles and deletion stay with an admin.", features: "Alert console\nJob runner for ALERT_OPEN\nPeople export without password hashes", sortOrder: 2, active: true },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Hale",
      email: "jonah.hale@example.com",
      topic: "Response checklist",
      body: "I wanted to confirm the desk only records a dispute I already opened with the bank. It does. I am not asking it to file one.",
      status: "READ",
      userId: holder.id,
    },
  });

  await prisma.mediaAsset.create({
    data: {
      title: "Harbor Market alert note",
      fileName: "harbor-market-alert.txt",
      mimeType: "text/plain",
      sizeBytes: 420,
      url: "/mark.svg",
      alt: "Text note about a bank alert. Not a photo of a card.",
      uploadedById: holder.id,
    },
  });

  const harborItems = await prisma.checklistItem.count({ where: { alertId: harbor.id, done: true } });
  const transitItems = await prisma.checklistItem.count({ where: { alertId: transit.id } });
  console.log(`Seeded Hold Card. Harbor Market checks done: ${harborItems}. Northline Transit checklist rows: ${transitItems}.`);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

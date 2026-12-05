"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Sora, sans-serif", background: "#070707", color: "#f6f3f1" }}>
        <main style={{ maxWidth: 640, margin: "12vh auto", padding: 24, borderTop: "4px solid #c1121f" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#ff3b30" }}>Server error</p>
          <h1 style={{ fontSize: 44, lineHeight: 1.05 }}>Hold Card needs this view to start again.</h1>
          <p>The root layout failed to render. Records in the local database are unchanged.</p>
          <button type="button" onClick={() => reset()} style={{ background: "#111", color: "#fff", border: 0, borderBottom: "3px solid #c1121f", padding: "10px 16px" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}

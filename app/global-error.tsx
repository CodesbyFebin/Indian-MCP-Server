"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0b0a08",
          color: "#f5f1e8",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: 520, textAlign: "center" }}>
          <p style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, color: "#f0a742", letterSpacing: 2 }}>
            GLOBAL_ERROR
          </p>
          <h1 style={{ fontSize: 28, margin: "12px 0", letterSpacing: -0.5 }}>
            The application shell failed to render
          </h1>
          <p style={{ color: "#a29a89", lineHeight: 1.6, fontSize: 14 }}>
            This is a root-level failure, so the layout could not be recovered. The error was logged
            {error.digest ? ` with digest ${error.digest}` : ""}.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              padding: "10px 18px",
              borderRadius: 10,
              border: "none",
              background: "#f0a742",
              color: "#14110c",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}

"use client"

// Shown when the root layout itself fails, so it cannot use the app's styles.
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeContent: "center",
          gap: 16,
          padding: 24,
          fontFamily: "system-ui, sans-serif",
          color: "#33101f",
        }}
      >
        <title>Bechedaw did not load</title>
        <h1 style={{ margin: 0 }}>Bechedaw did not load</h1>
        <p style={{ margin: 0 }}>
          Something failed on our side. Please try again.
        </p>
        <button
          onClick={retry}
          style={{
            justifySelf: "start",
            padding: "12px 24px",
            border: 0,
            borderRadius: 10,
            background: "#660033",
            color: "#fff",
            font: "inherit",
            fontWeight: 600,
          }}
        >
          Try again
        </button>
      </body>
    </html>
  )
}

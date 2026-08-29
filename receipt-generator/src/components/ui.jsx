export function Field({ label, children, hint }) {
  return (
    <label style={{ display: "block", marginBottom: 10 }}>
      <span
        style={{
          display: "block",
          fontSize: 12,
          fontWeight: 600,
          color: "var(--ui-label)",
          marginBottom: 4,
          letterSpacing: "0.02em",
        }}
      >
        {label}
      </span>
      {children}
      {hint && (
        <span style={{ display: "block", fontSize: 11.5, color: "var(--ui-label)", marginTop: 3 }}>
          {hint}
        </span>
      )}
    </label>
  );
}

export function Section({ title, children, action, open = true }) {
  return (
    <details
      open={open}
      style={{
        background: "var(--ui-card)",
        border: "1px solid var(--ui-border)",
        borderRadius: 10,
        marginBottom: 12,
      }}
    >
      <summary
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "13px 16px",
          cursor: "pointer",
          listStyle: "none",
        }}
      >
        <span
          style={{
            fontSize: 12.5,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "var(--ui-heading)",
          }}
        >
          {title}
        </span>
        <span onClick={(e) => e.preventDefault()}>{action}</span>
      </summary>
      <div style={{ padding: "0 16px 14px" }}>{children}</div>
    </details>
  );
}

export function Toggle({ checked, onChange, children }) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
        fontSize: 13,
        cursor: "pointer",
        marginBottom: 10,
      }}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export function Row({ children, gap = 10 }) {
  return <div style={{ display: "flex", gap, alignItems: "flex-start" }}>{children}</div>;
}

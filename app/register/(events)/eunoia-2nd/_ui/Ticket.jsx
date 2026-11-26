import Link from "next/link";

/** A ticket-shaped call to action: notched edges, a dashed perforation and a handwritten stub. */
export default function Ticket({ href, children, stub = "→", tone, size, type, onClick, disabled, className = "" }) {
  const cls = `eun-ticket${tone === "rose" ? " eun-ticket--rose" : ""}${size === "sm" ? " eun-ticket--sm" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span aria-hidden="true">{stub}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type ?? "button"} className={cls} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

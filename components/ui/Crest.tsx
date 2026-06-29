/** Escudo de equipo (logo). Usa <img> normal para no requerir config de dominios de next/image. */
export function Crest({
  url,
  size = 20,
  className = "",
}: {
  url: string | null | undefined;
  size?: number;
  className?: string;
}) {
  if (!url) {
    return (
      <span
        aria-hidden
        className={`inline-block shrink-0 rounded-full bg-surface-3 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      aria-hidden
      loading="lazy"
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Galeri foto ringkas; klik membuka ukuran penuh di tab baru. */
export function PhotoGrid({ urls, alt }: { urls: string[]; alt: string }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {urls.map((url, i) => (
        <li key={url} className="aspect-square overflow-hidden rounded-btn border border-line bg-surface-subtle">
          <a href={url} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- URL Supabase Storage, sudah WebP ≤1600px */}
            <img src={url} alt={`${alt} ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
          </a>
        </li>
      ))}
    </ul>
  );
}

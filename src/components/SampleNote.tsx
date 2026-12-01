export function SampleNote({ className = "" }: { className?: string }) {
  return (
    <footer className={`px-gutter py-6 text-sm text-muted ${className}`}>
      <p>
        Prototype. All casinos, offers and codes are sample data, not real promotions. Distances are from{" "}
        downtown Reno.
      </p>
      <p className="mt-2">
        Must be 21+. Gambling problem? Call{" "}
        <a href="tel:18004262537" className="font-medium text-ink underline underline-offset-2">
          1-800-GAMBLER
        </a>
        .
      </p>
    </footer>
  );
}

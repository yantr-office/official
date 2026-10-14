import Image from "next/image";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

/**
 * Yantr wordmark + Y glyph logo.
 */
export default function Logo({ className = "", showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src="/logo.png"
        alt="Yantr logo"
        width={40}
        height={40}
        className="h-9 w-auto shrink-0 object-contain"
        priority
      />
      {showWordmark && (
        <span className="leading-none">
          <span className="font-display text-[1.35rem] font-bold tracking-tight text-mist">
            YANTR
          </span>
        </span>
      )}
    </span>
  );
}

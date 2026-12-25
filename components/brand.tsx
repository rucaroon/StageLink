
import Link from 'next/link';
import Image from 'next/image';

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="StageLink Home"
      className="inline-flex items-center gap-2"
    >
      {/* StageLink Icon */}
      <div className="relative h-10 w-10 shrink-0 overflow-hidden">
        <Image
          src="/stagelink-logo.webp.png"
          alt=""
          width={112}
          height={112}
          priority
          className="absolute left-[-34px] top-[-27px] max-w-none"
        />
      </div>

      {/* StageLink Text */}
      <span
        className={`display text-[25px] font-black tracking-[-.06em] ${
          light ? 'text-white' : 'text-[#B5121B]'
        }`}
      >
        STAGE
        <span className={light ? 'text-white/65' : 'text-[#111]'}>
          LINK.
        </span>
      </span>
    </Link>
  );
}

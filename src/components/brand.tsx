import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 text-ink">
      <span className="relative grid h-8 w-8 place-items-center bg-black text-[10px] font-bold tracking-widest text-white">
        HC
        <span className="absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 bg-[#c1121f]" />
      </span>
      <span className="text-lg font-semibold leading-none tracking-tight">Hold Card</span>
    </Link>
  );
}

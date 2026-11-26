import Image from "next/image";

type BrandMarkProps = {
  className?: string;
  priority?: boolean;
};

const imgClass = "h-full w-full object-contain transition-transform duration-300 ease-out group-hover/mark:scale-110 motion-reduce:transform-none";

export default function BrandMark({ className = "h-11 w-11", priority = false }: BrandMarkProps) {
  return (
    <span aria-hidden="true" className={`group/mark relative inline-flex shrink-0 items-center justify-center p-1 ${className}`}>
      <Image src="/logo-oh-metal-dark.svg" alt="" width={104} height={104} unoptimized priority={priority} className={`brand-mark-dark ${imgClass}`} />
      <Image src="/logo-oh-metal-light.svg" alt="" width={104} height={104} unoptimized priority={priority} className={`brand-mark-light absolute inset-1 !h-[calc(100%-8px)] !w-[calc(100%-8px)] ${imgClass}`} />
    </span>
  );
}

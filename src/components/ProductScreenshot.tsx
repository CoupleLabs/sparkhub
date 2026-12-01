import Image from "next/image";
import type { SourceProduct } from "@/lib/source-product-record";

export function screenPath(file: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/product-screens/${file}.png`;
}

export default function ProductScreenshot({ shot, large = false }: {
  shot: NonNullable<SourceProduct["screenshot"]>; large?: boolean;
}) {
  return <Image src={screenPath(shot.file)} alt={shot.alt} width={1000} height={640}
    sizes={large ? "(max-width: 768px) 90vw, 780px" : "(max-width: 640px) 90vw, 380px"}
    className={large ? "mx-auto max-h-[32rem] w-auto max-w-full object-contain" : "h-full w-full object-contain"} />;
}

import Image from "next/image";
import logo from "@/app/icon.png";

export function BrandMark() {
  return (
    <div className="brand-mark" aria-label="ReelScribe">
      <Image
        src={logo}
        alt=""
        width={28}
        height={28}
        className="brand-isotipo-img"
        priority
      />
      <span className="brand-wordmark">ReelScribe</span>
    </div>
  );
}

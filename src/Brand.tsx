import { useState } from "react";

export function BrandMark({ size = 36 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 39c-4 0-7-3-7-7v-7h-6a7 7 0 0 1 0-14h6V9a7 7 0 0 1 14 0v7h6a7 7 0 0 1 0 14h-6v2c0 4-3 7-7 7Z" stroke="#4F2BD7" strokeWidth="4" strokeLinejoin="round" transform="translate(0 3)" />
      <path d="M37 19a7 7 0 0 1 0 14h-6" stroke="#00D4FF" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ) : (
    <img className="shrink-0" width={size} height={size} src={`${import.meta.env.BASE_URL}healthcare-mark.png`} alt="" onError={() => setFailed(true)} />
  );
}

export function Logo() {
  return (
    <div className="logo">
      <BrandMark size={30} />
      <b>HEALTH<span>•</span>CARE</b>
    </div>
  );
}

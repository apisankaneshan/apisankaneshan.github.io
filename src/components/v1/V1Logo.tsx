"use client";

import { useState } from "react";
import Image from "next/image";

export function V1Logo() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="v1-logo v1-logo-fallback" aria-hidden="true">
        AK
      </div>
    );
  }

  return (
    <Image
      className="v1-logo"
      src="/images/logo.jpg"
      alt="Apisan Kaneshan"
      width={300}
      height={350}
      onError={() => setFailed(true)}
    />
  );
}

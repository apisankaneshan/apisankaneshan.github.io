"use client";

import { useState } from "react";
import Image from "next/image";

export function V2Photo() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="v2-photo">
      {failed ? (
        <div className="v2-photo-fallback" aria-hidden="true">
          AK
        </div>
      ) : (
        <Image
          className="v2-photo-img"
          src="/images/about-me-pic.jpg"
          alt="Apisan Kaneshan"
          width={400}
          height={400}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

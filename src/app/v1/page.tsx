import type { Metadata } from "next";
import "@/styles/v1.css";
import { V1Back } from "@/components/v1/V1Back";
import { V1Hero } from "@/components/v1/V1Hero";
import { V1Resume } from "@/components/v1/V1Resume";
import { V1Skills } from "@/components/v1/V1Skills";

export const metadata: Metadata = {
  title: "Apisan Kaneshan | Computer Engineering Student",
  description: "The first version of Apisan Kaneshan's portfolio.",
};

export default function V1Page() {
  return (
    <div className="v1" id="top">
      <V1Back />
      <main>
        <V1Hero />
        <V1Skills />
        <V1Resume />
      </main>
    </div>
  );
}

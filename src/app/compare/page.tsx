import type { Metadata } from "next";
import { Desk } from "@/components/Desk";

export const metadata: Metadata = { title: "Compare packages · Bakeoff" };

export default function ComparePage() {
  return <Desk />;
}

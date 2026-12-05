import type { Metadata } from "next";
import { ProveHub } from "@/components/prove/prove-hub";

export const metadata: Metadata = {
  title: "JARVIS · Laboratorio Prove Interfaccia",
  description: "Hub comparativo e griglia di valutazione delle proposte UI per la demo del 14 dicembre.",
};

export default function ProvePage() {
  return <ProveHub />;
}

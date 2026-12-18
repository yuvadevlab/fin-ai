import { notFound } from "next/navigation";
import { LoansPage } from "@/features/loans/components/LoansPage";
import { FEATURE_FLAGS } from "@/lib/app-constants";

export default function LoansRoute() {
  if (!FEATURE_FLAGS.LOANS) {
    notFound();
  }
  return <LoansPage />;
}

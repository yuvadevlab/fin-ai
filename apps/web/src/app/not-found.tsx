import Link from "next/link";
import { APP_ROUTES } from "@/lib/routes";
import { COMMON_COPY } from "@/lib/ui-copy/common";
import { Heading, Text } from "@fin-ai/ui";

/**
 * Root 404 Page Component for FinAI Web.
 */
export default function NotFound() {
  return (
    <main className="fn-not-found-main">
      <Heading as="h1" className="fn-not-found-title">
        {COMMON_COPY.NOT_FOUND.TITLE}
      </Heading>
      <Text className="fn-not-found-desc">{COMMON_COPY.NOT_FOUND.DESC}</Text>
      <Link href={APP_ROUTES.HOME} className="fn-not-found-btn">
        {COMMON_COPY.NOT_FOUND.RETURN_HOME}
      </Link>
    </main>
  );
}

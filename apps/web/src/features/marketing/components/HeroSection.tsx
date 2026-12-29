"use client";

/**
 * @file apps/web/src/features/marketing/components/HeroSection.tsx
 * @description Accessible hero banner with Sign In / Open Dashboard as primary CTA and Request Access as secondary.
 * @module @fin-ai/web/features/marketing/components/HeroSection
 */

import React from "react";
import Link from "next/link";
import { Badge, Button, Heading, Text } from "@fin-ai/ui";
import { ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { UI_COPY } from "@/lib/ui-copy";
import { APP_ROUTES, DEVLAB_PORTAL_ROUTES } from "@/lib/routes";
import { useEarlyAccess } from "../context/EarlyAccessContext";

export function HeroSection(): React.JSX.Element {
  const copy = UI_COPY.MARKETING.HERO;
  const loginUrl = DEVLAB_PORTAL_ROUTES.LOGIN();
  const { openModal } = useEarlyAccess();

  return (
    <section className="fn-mkt-hero" aria-labelledby="hero-headline">
      <div className="fn-mkt-hero-glow" aria-hidden="true" />
      <div className="fn-mkt-container fn-mkt-hero-content">
        <Badge className="fn-mkt-badge">
          <Sparkles className="fn-icon-xs" aria-hidden="true" />
          <span>{copy.BADGE}</span>
        </Badge>

        <Heading as="h1" id="hero-headline" className="fn-mkt-hero-headline">
          {copy.HEADLINE_PRE}{" "}
          <span className="fn-mkt-hero-headline-accent">{copy.HEADLINE_ACCENT}</span>
        </Heading>

        <Text className="fn-mkt-hero-sub">{copy.SUBTITLE}</Text>

        <div className="fn-mkt-hero-actions">
          <Button size="lg" asChild>
            <a href={loginUrl}>
              {UI_COPY.MARKETING.NAV.SIGN_IN}
              <ArrowRight className="fn-mkt-btn-arrow" aria-hidden="true" />
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={openModal}>
            {copy.CTA_PRIMARY}
          </Button>
          <Button variant="ghost" size="lg" asChild>
            <Link href={APP_ROUTES.FEATURES}>{copy.CTA_SECONDARY}</Link>
          </Button>
        </div>

        <ul className="fn-mkt-trust-strip" role="list">
          {copy.TRUST_PILLS.map((pill) => (
            <li key={pill} className="fn-mkt-trust-item">
              <ShieldCheck className="fn-mkt-trust-icon" aria-hidden="true" />
              <span>{pill}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

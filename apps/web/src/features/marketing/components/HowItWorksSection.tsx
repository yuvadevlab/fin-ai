import React from "react";
import { Badge, Heading, Text } from "@fin-ai/ui";
import { UI_COPY } from "@/lib/ui-copy";

export function HowItWorksSection(): React.JSX.Element {
  const copy = UI_COPY.MARKETING.HOW_IT_WORKS;

  return (
    <section className="fn-mkt-section fn-mkt-section-bordered" aria-labelledby="workflow-heading">
      <div className="fn-mkt-container">
        <div className="fn-mkt-section-header">
          <Badge className="fn-mkt-badge">{copy.BADGE}</Badge>
          <Heading as="h2" id="workflow-heading" className="fn-mkt-section-title">
            {copy.TITLE}
          </Heading>
          <Text className="fn-mkt-section-sub">{copy.SUBTITLE}</Text>
        </div>

        <ol className="fn-mkt-steps-grid" aria-label="FinAI wealth creation steps">
          {copy.STEPS.map((step) => (
            <li key={step.number} className="fn-mkt-step-card">
              <span className="fn-mkt-step-num" aria-hidden="true">
                {step.number}
              </span>
              <Heading as="h3" className="fn-mkt-card-title">
                {step.title}
              </Heading>
              <Text className="fn-mkt-card-desc">{step.description}</Text>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

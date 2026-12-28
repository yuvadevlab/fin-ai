"use client";

import React, { useEffect } from "react";
import { DEVLAB_PORTAL_ROUTES } from "@/lib";
import { UI_COPY } from "@/lib/ui-copy";
import { Heading, Text } from "@fin-ai/ui";

export function ForgotPasswordView() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.location.href = DEVLAB_PORTAL_ROUTES.FORGOT_PASSWORD();
    }
  }, []);

  return (
    <div className="fn-auth-page">
      <div className="fn-auth-card">
        <Heading as="h1" className="fn-auth-title">
          {UI_COPY.AUTH.FORGOT_PASSWORD.TITLE}
        </Heading>
        <Text className="fn-auth-desc">{UI_COPY.AUTH.FORGOT_PASSWORD.DESCRIPTION}</Text>
      </div>
    </div>
  );
}

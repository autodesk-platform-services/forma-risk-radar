/** Allowlisted stages only: never log tokens, cookies, URLs, or exception text. */
export type AuthenticationFailureStage =
  | "login.configuration-or-redirect"
  | "callback.configuration"
  | "callback.audit"
  | "callback.previous-session-revocation"
  | "callback.session-establishment"
  | "callback.session-cleanup"
  | "logout.configuration"
  | "logout.audit"
  | "logout.session-revocation";

export function logAuthenticationFailure(
  correlationId: string,
  stage: AuthenticationFailureStage,
  error: unknown,
): void {
  // Error messages/stacks can contain OAuth codes, request URLs, credentials,
  // SQL connection strings, or user content. Classify without serializing them.
  const errorType = error instanceof TypeError ? "TypeError"
    : error instanceof RangeError ? "RangeError"
    : error instanceof Error ? "Error"
    : "Unknown";
  console.error("Autodesk authentication operation failed.", {
    correlationId,
    stage,
    errorType,
  });
}

/**
 * Extracts a bounded, well-formed client IP for rate limiting.
 * Never use the raw x-forwarded-for string: an attacker can append arbitrary
 * values to it and receive a fresh rate-limit bucket on every request.
 */
export function getClientIp(req: Request): string {
  const forwardedFirstHop = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwardedFirstHop && forwardedFirstHop.length <= 64 && /^[0-9a-fA-F:[\].]+$/.test(forwardedFirstHop)) {
    return forwardedFirstHop;
  }

  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64 && /^[0-9a-fA-F:[\].]+$/.test(realIp)) {
    return realIp;
  }

  return "unknown";
}

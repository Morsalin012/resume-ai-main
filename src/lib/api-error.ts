export function getApiErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;
    if (
      typeof data === "object" &&
      data !== null &&
      "detail" in data &&
      typeof data.detail === "string"
    ) {
      return data.detail;
    }
  }

  return error instanceof Error && error.message ? error.message : fallback;
}

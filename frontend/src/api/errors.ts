import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./client";

/** A message written for people, never raw JSON. */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) return err.message || fallback;
  if (err instanceof Error && err.message) return fallback;
  return fallback;
}

export function isStatus(err: unknown, status: number) {
  return err instanceof ApiError && err.status === status;
}

/**
 * Put 422 validation errors onto matching form fields.
 * Returns true if at least one field got an error, so the caller can skip the toast.
 * `extra` maps other known errors (e.g. a 409 detail) onto a field.
 */
export function applyServerErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  extra?: (err: ApiError) => { field: Path<T>; message: string } | null,
): boolean {
  if (!(err instanceof ApiError)) return false;
  let applied = false;

  for (const issue of err.issues) {
    const name = [...issue.loc].reverse().find((part) => typeof part === "string" && part !== "body");
    if (typeof name === "string" && (fields as readonly string[]).includes(name)) {
      setError(name as Path<T>, { type: "server", message: issue.msg.replace(/^Value error, /, "") });
      applied = true;
    }
  }

  const mapped = extra?.(err);
  if (mapped) {
    setError(mapped.field, { type: "server", message: mapped.message });
    applied = true;
  }
  return applied;
}

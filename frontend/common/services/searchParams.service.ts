/** The param's value when it's one of `allowed`. */
export function paramIn<T extends string>(value: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  return allowed.find((item) => item === value);
}

/** "/tournaments?status=live": the path with the params that have a value. A list repeats its param. */
export function withParams(path: string, params: Record<string, string | string[] | undefined>): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    for (const item of [value ?? []].flat()) if (item) query.append(name, item);
  }
  return query.size > 0 ? `${path}?${query}` : path;
}

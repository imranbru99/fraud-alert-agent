export function paginate(pageParam: string | undefined, pageSize = 20) {
  const parsed = Number.parseInt(pageParam || "1", 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  return { page, pageSize, skip: (page - 1) * pageSize };
}

export function keptQuery(params: Record<string, string | undefined>, page?: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  if (page && page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Reports and Guides are aliases; their canonical pages live under Research and Blog. */
export function canonicalResourceType(type: string): string {
  if (type === "reports") return "research";
  if (type === "guides") return "blog";
  return type;
}

export function iriToId(iri: string): number {
  const match = /\/(\d+)$/.exec(iri);
  if (!match) {
    throw new Error(`IRI invalide : "${iri}"`);
  }
  return Number(match[1]);
}

export function idToIri(resource: string, id: number): string {
  return `/api/${resource}/${id}`;
}

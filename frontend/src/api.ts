import type { LocationInput, ProviderDetail, ProviderSummary } from "./types";

const API_BASE =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "/api" : "/api");

export async function discoverNearby(
  input: LocationInput
): Promise<ProviderSummary[]> {
  const res = await fetch(`${API_BASE}/discover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      longitude: input.longitude,
      latitude: input.latitude,
      radius_meters: input.radius_meters ?? 5000,
      service_type: input.service_type ?? null,
    }),
  });
  if (!res.ok) throw new Error("Discover request failed");
  return res.json();
}

export async function getProvider(id: string): Promise<ProviderDetail> {
  const res = await fetch(`${API_BASE}/providers/${id}`);
  if (!res.ok) throw new Error("Provider not found");
  return res.json();
}

export async function getServiceTypes(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/service-types`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.service_types ?? [];
}

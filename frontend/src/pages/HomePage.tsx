import { useCallback, useEffect, useState } from "react";
import { discoverNearby, getServiceTypes } from "../api";
import type { ProviderSummary } from "../types";
import { useSaved } from "../context/SavedContext";
import { DiscoveryPanel } from "../components/DiscoveryPanel";
import { ProviderList } from "../components/ProviderList";
import { ProviderDetailModal } from "../components/ProviderDetailModal";
import type { LocationState } from "../types";

export function HomePage() {
  const { toggleSaved, isSaved } = useSaved();
  const [location, setLocation] = useState<LocationState>({ status: "idle" });
  const [providers, setProviders] = useState<ProviderSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [radius, setRadius] = useState(5000);
  const [serviceFilter, setServiceFilter] = useState<string | null>(null);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    setLocation({ status: "requesting" });
    if (!navigator.geolocation) {
      setLocation({ status: "error", message: "Geolocation not supported" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          status: "ready",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setLocation({
          status: err.code === 1 ? "denied" : "error",
          message: err.message || "Could not get location",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    getServiceTypes().then(setServiceTypes);
  }, []);

  useEffect(() => {
    if (location.status !== "ready") {
      setProviders([]);
      return;
    }
    setLoading(true);
    discoverNearby({
      longitude: location.lng,
      latitude: location.lat,
      radius_meters: radius,
      service_type: serviceFilter,
    })
      .then(setProviders)
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, [location, radius, serviceFilter]);

  return (
    <>
      <section className="page-intro">
        <h1 className="page-title">Find nearby services</h1>
        <p className="page-desc">Discover tailors, electricians, cobblers and more near you. Results are sorted by distance and community trust.</p>
      </section>
      <DiscoveryPanel
        location={location}
        onRequestLocation={requestLocation}
        radius={radius}
        onRadiusChange={setRadius}
        serviceTypes={serviceTypes}
        serviceFilter={serviceFilter}
        onServiceFilterChange={setServiceFilter}
      />
      <ProviderList
        providers={providers}
        loading={loading}
        onViewDetails={setSelectedProviderId}
        onSaveToggle={(id, e) => {
          e?.stopPropagation();
          toggleSaved(id);
        }}
        isSaved={isSaved}
      />
      <ProviderDetailModal
        providerId={selectedProviderId}
        onClose={() => setSelectedProviderId(null)}
      />
    </>
  );
}

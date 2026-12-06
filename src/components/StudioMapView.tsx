import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  Star,
} from "lucide-react";
import {
  isQuotaError,
  useAutocompleteSuggestions,
} from "../hooks/useAutocompleteSuggestions";

interface StudioMapViewProps {
  activeProductName: string;
  onAttachLocationToStudio: (locationSummary: string) => void;
  onNotify: (message: string) => void;
}

interface PlaceMarkerItem {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  rating?: number | null;
  userRatingCount?: number | null;
  googleMapsURI?: string | null;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  destinationName: string;
}

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: -6.2088, lng: 106.8456 };

const CATEGORY_PRESETS = [
  { label: "Kafe Estetik", query: "Kafe estetik Jakarta Selatan" },
  { label: "Studio Foto", query: "Studio foto kreatif Jakarta" },
  { label: "Toko Skincare", query: "Toko skincare dan kecantikan Jakarta" },
  { label: "Toko Gadget", query: "Toko elektronik dan gadget Jakarta" },
];

interface MarkerWithInfoProps {
  place: PlaceMarkerItem;
  isSelected: boolean;
  onSelect: (place: PlaceMarkerItem, marker: google.maps.marker.AdvancedMarkerElement) => void;
}

function PlaceAdvancedMarker({ place, isSelected, onSelect }: MarkerWithInfoProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={place.location}
      title={place.displayName}
      zIndex={isSelected ? 1000 : 1}
      onClick={() => {
        if (marker) {
          onSelect(place, marker);
        }
      }}
    >
      <Pin
        background={isSelected ? "#e11d48" : "#0f172a"}
        borderColor={isSelected ? "#9f1239" : "#334155"}
        glyphColor="#ffffff"
      />
    </AdvancedMarker>
  );
}

function StudioMapInner({
  activeProductName,
  onAttachLocationToStudio,
  onNotify,
}: StudioMapViewProps) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const routesLib = useMapsLibrary("routes");
  const apiStatus = useApiLoadingStatus();

  const [searchInput, setSearchInput] = useState("");
  const [places, setPlaces] = useState<PlaceMarkerItem[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceMarkerItem | null>(null);
  const [selectedMarker, setSelectedMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(false);

  const [userOrigin, setUserOrigin] = useState<google.maps.LatLngLiteral | null>(null);
  const [travelMode, setTravelMode] = useState<"DRIVING" | "WALKING">("DRIVING");
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isComputingRoute, setIsComputingRoute] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const routeRequestIdRef = useRef(0);

  const {
    suggestions,
    error: autocompleteError,
    retry: retryAutocomplete,
    resetSession,
  } = useAutocompleteSuggestions(searchInput, ["id"]);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  const executeTextSearch = useCallback(
    async (queryText: string) => {
      const cleaned = queryText.trim();
      if (!cleaned) {
        setMapError("Masukkan kata kunci lokasi atau pilih kategori pencarian.");
        return;
      }
      if (!placesLib) {
        setMapError("Layanan Google Maps Places sedang dimuat. Silakan coba sebentar lagi.");
        return;
      }

      setIsSearching(true);
      setMapError(null);
      setInfoWindowOpen(false);
      clearPolylines();
      setRouteSummary(null);

      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: cleaned,
          fields: [
            "id",
            "displayName",
            "formattedAddress",
            "location",
            "rating",
            "userRatingCount",
            "googleMapsURI",
          ],
          language: "id",
          region: "ID",
          maxResultCount: 8,
          ...(map?.getBounds() ? { locationBias: map.getBounds()! } : {}),
        };

        const { places: foundPlaces } = await placesLib.Place.searchByText(request);
        const mapped: PlaceMarkerItem[] = (foundPlaces ?? [])
          .filter((p) => p.location != null)
          .map((p) => ({
            id: p.id || `${p.displayName}-${p.location!.lat()}-${p.location!.lng()}`,
            displayName: p.displayName || "Lokasi Tanpa Nama",
            formattedAddress: p.formattedAddress || "Alamat tidak tersedia",
            location: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            rating: p.rating ?? null,
            userRatingCount: p.userRatingCount ?? null,
            googleMapsURI: p.googleMapsURI ?? null,
          }));

        setPlaces(mapped);
        if (mapped.length === 0) {
          setSelectedPlace(null);
          setMapError("Tidak ditemukan lokasi yang cocok untuk pencarian tersebut.");
        } else {
          setSelectedPlace(mapped[0]);
          if (map) {
            const bounds = new google.maps.LatLngBounds();
            mapped.forEach((item) => bounds.extend(item.location));
            if (mapped.length === 1) {
              map.setCenter(mapped[0].location);
              map.setZoom(15);
            } else {
              map.fitBounds(bounds, 48);
            }
          }
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        setMapError(
          err instanceof Error
            ? `Gagal memuat hasil lokasi: ${err.message}`
            : "Gagal memuat daftar lokasi dari Google Maps."
        );
      } finally {
        setIsSearching(false);
      }
    },
    [placesLib, map, clearPolylines]
  );

  const handleSuggestionPick = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;
    const place = suggestion.placePrediction.toPlace();
    setMapError(null);

    try {
      await place.fetchFields({
        fields: [
          "id",
          "displayName",
          "formattedAddress",
          "location",
          "viewport",
          "rating",
          "userRatingCount",
          "googleMapsURI",
        ],
      });

      resetSession();
      setSearchInput(place.displayName || "");

      if (!place.location) {
        setMapError("Koordinat lokasi tidak tersedia untuk pilihan ini.");
        return;
      }

      const item: PlaceMarkerItem = {
        id: place.id || `${place.displayName}-${Date.now()}`,
        displayName: place.displayName || "Lokasi Terpilih",
        formattedAddress: place.formattedAddress || "Alamat tidak tersedia",
        location: {
          lat: place.location.lat(),
          lng: place.location.lng(),
        },
        rating: place.rating ?? null,
        userRatingCount: place.userRatingCount ?? null,
        googleMapsURI: place.googleMapsURI ?? null,
      };

      setPlaces([item]);
      setSelectedPlace(item);
      setInfoWindowOpen(false);
      clearPolylines();
      setRouteSummary(null);

      if (map) {
        if (place.viewport) {
          map.fitBounds(place.viewport);
        } else {
          map.setCenter(item.location);
          map.setZoom(15);
        }
      }
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
      }
      setMapError("Gagal mengambil detail lokasi terpilih.");
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      onNotify("Perangkat atau browser Anda tidak mendukung geolokasi.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserOrigin(coords);
        if (map) {
          map.setCenter(coords);
          map.setZoom(14);
        }
        onNotify("Lokasi Anda berhasil ditandai sebagai titik berangkat.");
      },
      () => {
        onNotify("Izin lokasi ditolak atau tidak tersedia.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleComputeRoute = useCallback(
    async (destination: PlaceMarkerItem, mode: "DRIVING" | "WALKING") => {
      if (!routesLib || !map) {
        setMapError("Layanan rute Google Maps belum siap.");
        return;
      }

      const originPoint = userOrigin ?? DEFAULT_CENTER;
      const requestId = ++routeRequestIdRef.current;

      setIsComputingRoute(true);
      setMapError(null);
      clearPolylines();

      try {
        const request: google.maps.routes.ComputeRoutesRequest = {
          origin: originPoint,
          destination: destination.location,
          travelMode: mode,
          fields: ["path", "distanceMeters", "durationMillis", "viewport"],
        };

        const { routes } = await routesLib.Route.computeRoutes(request);
        if (requestId !== routeRequestIdRef.current) return;

        if (!routes || routes.length === 0) {
          setRouteSummary(null);
          setMapError("Rute menuju lokasi ini tidak ditemukan.");
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: "#e11d48",
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          destinationName: destination.displayName,
        });
      } catch (err: unknown) {
        if (requestId !== routeRequestIdRef.current) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        setMapError(
          err instanceof Error
            ? `Gagal menghitung rute: ${err.message}`
            : "Gagal menghitung rute perjalanan."
        );
      } finally {
        if (requestId === routeRequestIdRef.current) {
          setIsComputingRoute(false);
        }
      }
    },
    [routesLib, map, userOrigin, clearPolylines]
  );

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    resetSession();
    void executeTextSearch(searchInput);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Peta Lokasi Syuting & Toko Partner
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Temukan kafe estetik, studio foto, atau gerai produk resmi untuk kebutuhan produksi konten{" "}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {activeProductName || "afiliasi"}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A26] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap self-start shrink-0"
        >
          <LocateFixed className="w-4 h-4 text-rose-600" />
          <span>{userOrigin ? "Perbarui Lokasi Saya" : "Gunakan Lokasi Saya"}</span>
        </button>
      </div>

      {apiStatus === APILoadingStatus.AUTH_FAILURE || apiStatus === APILoadingStatus.FAILED ? (
        <div
          role="alert"
          className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200"
        >
          Google Maps Platform tidak dapat dimuat saat ini. Periksa konfigurasi atau kuota kunci API Google Maps Anda.
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panel Pencarian & Daftar Lokasi */}
        <section
          aria-label="Pencarian Lokasi Produksi"
          className="lg:col-span-5 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5"
        >
          <form onSubmit={handleSearchSubmit} className="space-y-3" noValidate>
            <label
              htmlFor="map-search-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Cari Lokasi Syuting, Kota, atau Toko Resmi
            </label>
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="map-search-input"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Contoh: Kafe estetik Kemang atau Studio Foto..."
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-rose-600"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                {isSearching ? "Mencari..." : "Cari"}
              </button>
            </div>

            {autocompleteError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Saran otomatis tidak tersedia.{" "}
                <button
                  type="button"
                  onClick={retryAutocomplete}
                  className="underline font-medium"
                >
                  Coba lagi
                </button>
              </p>
            )}

            {suggestions.length > 0 && (
              <ul
                aria-label="Saran lokasi otomatis"
                className="border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                {suggestions.slice(0, 5).map((s) => {
                  const pred = s.placePrediction;
                  if (!pred) return null;
                  return (
                    <li key={pred.placeId || pred.text.text}>
                      <button
                        type="button"
                        onClick={() => void handleSuggestionPick(s)}
                        className="w-full px-3.5 py-2.5 text-left text-xs text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2"
                      >
                        <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">{pred.text.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </form>

          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Kategori Cepat
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSearchInput(preset.query);
                    resetSession();
                    void executeTextSearch(preset.query);
                  }}
                  className="px-3 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {mapError && (
            <div
              role="alert"
              className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300"
            >
              {mapError}
            </div>
          )}

          {routeSummary && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  Rute ke {routeSummary.destinationName}
                </p>
                <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-lg">
                  {(
                    [
                      { id: "DRIVING", label: "Mobil" },
                      { id: "WALKING", label: "Jalan" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setTravelMode(m.id);
                        if (selectedPlace) void handleComputeRoute(selectedPlace, m.id);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                        travelMode === m.id
                          ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm font-mono tabular-nums text-slate-800 dark:text-slate-200">
                {(routeSummary.distanceMeters / 1000).toFixed(1)} km ·{" "}
                {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} menit
                {!userOrigin && (
                  <span className="text-xs font-sans text-slate-500 dark:text-slate-400">
                    {" "}
                    (dari pusat kota)
                  </span>
                )}
              </p>
            </div>
          )}

          {/* Daftar Hasil Tempat */}
          <div className="space-y-2">
            {isSearching ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengambil data lokasi dari Google Maps...</span>
              </div>
            ) : places.length === 0 ? (
              <div className="py-6 text-center border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pilih salah satu kategori cepat atau ketik nama lokasi di atas untuk menampilkan titik lokasi di peta.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[340px] overflow-y-auto pr-1">
                {places.map((item) => {
                  const active = selectedPlace?.id === item.id;
                  return (
                    <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.displayName}
                          </h2>
                          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">
                            {item.formattedAddress}
                          </p>
                        </div>
                        {item.rating != null && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {item.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPlace(item);
                            setInfoWindowOpen(false);
                            if (map) {
                              map.setCenter(item.location);
                              map.setZoom(15);
                            }
                          }}
                          className={`px-3 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950"
                              : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          Fokus Peta
                        </button>

                        <button
                          type="button"
                          disabled={isComputingRoute}
                          onClick={() => {
                            setSelectedPlace(item);
                            void handleComputeRoute(item, travelMode);
                          }}
                          className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          <Navigation className="w-3.5 h-3.5 text-rose-600" />
                          <span>Rute</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onAttachLocationToStudio(
                              `${item.displayName} (${item.formattedAddress})`
                            );
                          }}
                          className="px-3 min-h-[36px] rounded-lg text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 whitespace-nowrap"
                        >
                          Pakai di Studio
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Peta Interaktif Google Maps */}
        <section
          aria-label="Peta Interaktif Google Maps"
          className="lg:col-span-7 bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
        >
          <div className="w-full h-[380px] sm:h-[460px] lg:h-[540px] relative">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={DEFAULT_CENTER}
              defaultZoom={12}
              gestureHandling="greedy"
              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
              onClick={() => setInfoWindowOpen(false)}
              style={{ width: "100%", height: "100%" }}
            >
              {userOrigin && (
                <AdvancedMarker position={userOrigin} title="Lokasi Anda">
                  <Pin background="#2563eb" borderColor="#1d4ed8" glyphColor="#ffffff" />
                </AdvancedMarker>
              )}

              {places.map((item) => (
                <PlaceAdvancedMarker
                  key={item.id}
                  place={item}
                  isSelected={selectedPlace?.id === item.id}
                  onSelect={(picked, marker) => {
                    setSelectedPlace(picked);
                    setSelectedMarker(marker);
                    setInfoWindowOpen(true);
                  }}
                />
              ))}

              {infoWindowOpen && selectedPlace && selectedMarker && (
                <InfoWindow
                  anchor={selectedMarker}
                  onCloseClick={() => setInfoWindowOpen(false)}
                >
                  <div className="max-w-[230px] p-1 space-y-1.5 text-slate-900">
                    <p className="font-semibold text-sm leading-snug">
                      {selectedPlace.displayName}
                    </p>
                    <p className="text-xs text-slate-600 leading-snug">
                      {selectedPlace.formattedAddress}
                    </p>
                    {selectedPlace.googleMapsURI && (
                      <a
                        href={selectedPlace.googleMapsURI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline pt-1"
                      >
                        <span>Buka di Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </div>

          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Didukung oleh Google Maps Platform</span>
            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-700 dark:hover:text-slate-200"
            >
              Ketentuan Layanan Google Maps
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

export function StudioMapView(props: StudioMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Peta Lokasi Syuting Belum Aktif
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Kunci API Google Maps Platform (VITE_GOOGLE_MAPS_API_KEY) belum tersedia pada konfigurasi aplikasi.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="id"
      region="ID"
      libraries={["marker", "places", "routes"]}
    >
      <StudioMapInner {...props} />
    </APIProvider>
  );
}

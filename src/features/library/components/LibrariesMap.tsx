import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { LatLng, LatLngTuple, Map as LeafletMap } from "leaflet";
import { LocateFixed } from "lucide-react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import type { BoundingBox } from "../../../api/modules/libraries/librariesApi";
import type { LibraryMarker } from "../../../shared/types/library.type";
import { Button } from "../../../shared/components/ui/Button";
import { PriceDisplay } from "../../../shared/components/ui/PriceDisplay";
import { LibraryBookPriceDetails } from "./LibraryBookPriceDetails";

type LibrariesMapProps = {
  libraries: LibraryMarker[];
  initialPosition?: LatLngTuple;
  handleSelect: (library: LibraryMarker) => void;
  selectedId: number | null;
  autoLocate?: boolean;
  showLocateButton?: boolean;
  onBoundsChange?: (bounds: BoundingBox) => void;
};

function clampCoord(value: number, min: number, max: number): number {
  return Number(Math.min(max, Math.max(min, value)).toFixed(6));
}

function MapBehaviorController({
  autoLocate,
  onBoundsChange,
}: {
  autoLocate: boolean;
  onBoundsChange?: (bounds: BoundingBox) => void;
}) {
  const [userPosition, setUserPosition] = useState<LatLng | null>(null);
  const hasLocatedRef = useRef(false);
  const hasEmittedInitialRef = useRef(false);
  const onBoundsChangeRef = useRef(onBoundsChange);

  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange;
  }, [onBoundsChange]);

  const emitBounds = useCallback((mapInstance: LeafletMap) => {
    if (!onBoundsChangeRef.current) return;
    const b = mapInstance.getBounds();
    onBoundsChangeRef.current({
      minLat: clampCoord(b.getSouth(), -90, 90),
      maxLat: clampCoord(b.getNorth(), -90, 90),
      minLng: clampCoord(b.getWest(), -180, 180),
      maxLng: clampCoord(b.getEast(), -180, 180),
    });
  }, []);

  const map = useMapEvents({
    locationfound(e) {
      setUserPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    },
    locationerror() {
      // Keep current map view when geolocation is unavailable or denied
    },
    moveend() {
      emitBounds(map);
    },
  });

  useEffect(() => {
    if (!hasEmittedInitialRef.current) {
      hasEmittedInitialRef.current = true;
      emitBounds(map);
    }
  }, [emitBounds, map]);

  useEffect(() => {
    if (autoLocate && !hasLocatedRef.current) {
      hasLocatedRef.current = true;
      map.locate();
    }
  }, [autoLocate, map]);

  if (!userPosition) return null;

  return (
    <CircleMarker
      center={userPosition}
      radius={8}
      pathOptions={{
        color: "#2563eb",
        fillColor: "#3b82f6",
        fillOpacity: 0.75,
      }}
    >
      <Popup>موقعك الحالي</Popup>
    </CircleMarker>
  );
}

export const LibrariesMap = memo(function LibrariesMap({
  initialPosition,
  libraries,
  handleSelect,
  selectedId,
  autoLocate = false,
  showLocateButton = false,
  onBoundsChange,
}: LibrariesMapProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  
  const center: LatLngTuple =
    initialPosition ??
    (libraries.length > 0
      ? [libraries[0].latitude, libraries[0].longitude]
      : [33.5138, 36.2765]);

  return (
    <div className="space-y-2.5">
      {showLocateButton && (
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => mapRef.current?.locate()}
            className="gap-1.5 border border-slate-200/90 bg-secondary px-3 py-1.5 text-xs text-foreground hover:bg-neutral-surface"
          >
            <LocateFixed size={14} aria-hidden="true" />
            الانتقال إلى موقعي
          </Button>
        </div>
      )}

      <div
        role="region"
        aria-label="مواقع المكتبات"
        className="h-72 w-full overflow-hidden rounded-xl border border-slate-200/90 sm:h-96"
      >
        <MapContainer
          ref={mapRef}
          center={center}
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution="مكتبات تطبيق بكسل"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {(autoLocate || showLocateButton || onBoundsChange) && (
            <MapBehaviorController
              autoLocate={autoLocate}
              onBoundsChange={onBoundsChange}
            />
          )}

          {libraries.map((library) => {
            const isSelected = library.id === selectedId;
            return (
              <Marker
                key={library.id}
                position={[library.latitude, library.longitude]}
              >
                <Popup minWidth={230}>
                  <div className="flex flex-col gap-2.5 text-right" dir="rtl">
                    <div className="space-y-0.5">
                      <strong className="block text-sm font-semibold text-foreground">
                        {library.title}
                      </strong>
                      {library.location && (
                        <span className="block text-xs text-muted">
                          {library.location}
                        </span>
                      )}
                    </div>

                    {library.price ? (
                      <div className="rounded-lg border border-slate-200/80 bg-secondary/40 p-2.5">
                        <LibraryBookPriceDetails
                          pagePrice={library.price.pagePrice}
                          pages={library.price.pageCount}
                          extraFees={library.price.extraFees}
                          totalPrice={library.price.total}
                        />
                      </div>
                    ) : (
                      library.pagePrice !== undefined &&
                      library.extraFees !== undefined && (
                        <dl className="space-y-1 rounded-lg border border-slate-200/80 bg-secondary/40 p-2 text-xs">
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">سعر الصفحة</dt>
                            <dd>
                              <PriceDisplay amount={library.pagePrice} />
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">رسوم إضافية</dt>
                            <dd>
                              <PriceDisplay amount={library.extraFees} />
                            </dd>
                          </div>
                        </dl>
                      )
                    )}

                    <Button
                      type="button"
                      className={
                        isSelected
                          ? "w-full border border-secondary bg-background text-foreground hover:bg-secondary/50"
                          : "w-full"
                      }
                      onClick={() => handleSelect(library)}
                    >
                      {isSelected ? "تم الاختيار" : "اختيار"}
                    </Button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
});

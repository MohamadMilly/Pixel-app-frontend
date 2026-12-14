import { memo } from "react";
import type { LatLngTuple } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { Library } from "../../../shared/types/library.type";
import { Button } from "../../../shared/components/ui/Button";

type LibrariesMapProps = {
  libraries: Library[];
  initialPosition?: LatLngTuple;
  handleSelect: (libraryId: number) => void;
  selectedId: number | null;
};

export const LibrariesMap = memo(function LibrariesMap({
  initialPosition,
  libraries,
  handleSelect,
  selectedId,
}: LibrariesMapProps) {
  const center: LatLngTuple =
    initialPosition ??
    (libraries.length > 0
      ? [libraries[0].latitude, libraries[0].longitude]
      : [33.5138, 36.2765]);

  return (
    <div
      role="region"
      aria-label="مواقع المكتبات"
      className="h-72 w-full overflow-hidden rounded-xl border border-slate-200/90 sm:h-96"
    >
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution="مكتبات تطبيق بكسل"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {libraries.map((library) => {
          const isSelected = library.id === selectedId;
          return (
            <Marker
              key={library.id}
              position={[library.latitude, library.longitude]}
            >
              <Popup>
                <div className="flex flex-col items-center gap-2">
                  <strong>{library.title}</strong>
                  <span>{library.location}</span>
                  <Button
                    className={
                      isSelected
                        ? "border border-secondary bg-background text-foreground hover:bg-secondary/50"
                        : ""
                    }
                    onClick={() => handleSelect(library.id)}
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
  );
});

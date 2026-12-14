import { useForm } from "react-hook-form";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import {
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
} from "react-router";
import { UserCog } from "lucide-react";
import {
  librariesApi,
  type LibraryPublicView,
} from "../../api/modules/libraries/librariesApi";
import {
  ratingsApi,
  type RatingItemView,
} from "../../api/modules/ratings/ratingsApi";
import { RatingsList } from "../../features/rating";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Text } from "../../shared/components/ui/Text";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface LibraryProfileFormValues {
  title: string;
  location: string;
  latitude: number;
  longitude: number;
  pagePrice: number;
  extraFees: number;
}

interface LibraryProfileLoaderData {
  library: LibraryPublicView;
  ratings: RatingItemView[];
}

function MapClickPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6)),
      );
    },
  });
  return <Marker position={[lat, lng]} />;
}

export async function libraryProfileLoader(): Promise<LibraryProfileLoaderData> {
  const [libErr, libRes] = await to(librariesApi.getOwn());
  if (libErr || !libRes) throw libErr;

  const [ratErr, ratRes] = await to(
    ratingsApi.listLibraryRatings(libRes.data.id, { limit: 10 }),
  );

  return {
    library: libRes.data,
    ratings: !ratErr && ratRes ? ratRes.data : [],
  };
}

export async function libraryProfileAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const [error] = await to<unknown, UnifiedError>(
    librariesApi.updateOwn({
      title: String(formData.get("title") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      latitude: Number(formData.get("latitude")),
      longitude: Number(formData.get("longitude")),
      pagePrice: Number(formData.get("pagePrice")),
      extraFees: Number(formData.get("extraFees")),
    }),
  );

  if (error) {
    return { error: error.message || "تعذر تحديث بيانات المكتبة." };
  }
  return { success: "تم حفظ التعديلات بنجاح." };
}

export function LibraryProfilePage() {
  const { library, ratings } = useLoaderData<LibraryProfileLoaderData>();
  const actionData = useActionData<
    { error?: string; success?: string } | undefined
  >();
  const submit = useSubmit();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LibraryProfileFormValues>({
    defaultValues: {
      title: library.title,
      location: library.location,
      latitude: library.latitude,
      longitude: library.longitude,
      pagePrice: library.pagePrice,
      extraFees: library.extraFees,
    },
  });

  const lat = Number(watch("latitude")) || library.latitude;
  const lng = Number(watch("longitude")) || library.longitude;

  const onSubmit = (data: LibraryProfileFormValues) => {
    submit(
      {
        title: data.title,
        location: data.location,
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        pagePrice: String(data.pagePrice),
        extraFees: String(data.extraFees),
      },
      { method: "post" },
    );
  };

  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={UserCog} title="ملف المكتبة وإعدادات التسعير" />
        <Text>
          حدّث معلومات المكتبة وموقعها على الخريطة وسعر طباعة الصفحة.
        </Text>
      </header>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}
      {actionData?.success && (
        <div className="mb-4 rounded-xl border border-success bg-success-surface p-3 text-sm text-success">
          {actionData.success}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-xs sm:p-6"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="title" className="block text-sm font-medium">
              اسم المكتبة
            </label>
            <Input
              id="title"
              {...register("title", {
                required: "اسم المكتبة مطلوب",
                minLength: { value: 2, message: "الحد الأدنى حرفان" },
                maxLength: { value: 120, message: "الحد الأقصى 120 حرفاً" },
              })}
            />
            {errors.title && (
              <p className="text-xs text-danger">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="location" className="block text-sm font-medium">
              العنوان
            </label>
            <Input
              id="location"
              {...register("location", {
                required: "العنوان مطلوب",
                minLength: { value: 2, message: "الحد الأدنى حرفان" },
                maxLength: { value: 255, message: "الحد الأقصى 255 حرفاً" },
              })}
            />
            {errors.location && (
              <p className="text-xs text-danger">{errors.location.message}</p>
            )}
          </div>
        </div>

        <div className="h-64 w-full overflow-hidden rounded-xl border border-slate-200/90 bg-background">
          <MapContainer center={[lat, lng]} zoom={13} className="h-full w-full">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapClickPicker
              lat={lat}
              lng={lng}
              onPick={(pickedLat, pickedLng) => {
                setValue("latitude", pickedLat, { shouldValidate: true });
                setValue("longitude", pickedLng, { shouldValidate: true });
              }}
            />
          </MapContainer>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <label htmlFor="latitude" className="block text-sm font-medium">
              خط العرض
            </label>
            <Input
              id="latitude"
              type="number"
              step="any"
              {...register("latitude", {
                required: true,
                valueAsNumber: true,
                min: -90,
                max: 90,
              })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="longitude" className="block text-sm font-medium">
              خط الطول
            </label>
            <Input
              id="longitude"
              type="number"
              step="any"
              {...register("longitude", {
                required: true,
                valueAsNumber: true,
                min: -180,
                max: 180,
              })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pagePrice" className="block text-sm font-medium">
              سعر الصفحة
            </label>
            <Input
              id="pagePrice"
              type="number"
              {...register("pagePrice", {
                required: true,
                valueAsNumber: true,
                min: 0,
              })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="extraFees" className="block text-sm font-medium">
              رسوم إضافية
            </label>
            <Input
              id="extraFees"
              type="number"
              {...register("extraFees", {
                required: true,
                valueAsNumber: true,
                min: 0,
              })}
            />
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "جارٍ الحفظ..." : "حفظ التعديلات"}
        </Button>
      </form>

      <section className="mt-8 space-y-4">
        <Heading level={2}>أحدث تقييمات العملاء لمكتبتك</Heading>
        <RatingsList ratings={ratings} />
      </section>
    </PageContainer>
  );
}

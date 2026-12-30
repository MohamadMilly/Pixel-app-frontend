import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import { useForm } from "react-hook-form";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { LocateFixed } from "lucide-react";
import {
  redirect,
  useActionData,
  useNavigation,
  useSubmit,
  type ActionFunctionArgs,
} from "react-router";
import { saveTokens } from "../../api/authSession";
import { authApi } from "../../api/modules/auth/authApi";
import type { AuthTokenView } from "../../api/modules/auth/dtos/shared.types";
import type { ApiSuccessResponse } from "../../api/types/response.types";
import { Button } from "../../shared/components/ui/Button";
import { Heading } from "../../shared/components/ui/Heading";
import { Input } from "../../shared/components/ui/Input";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";
import type { UnifiedError } from "../../shared/types/error.types";
import { to } from "../../shared/utils/errors/to";

interface LibrarySignupFormValues {
  username: string;
  password: string;
  firstname?: string;
  lastname?: string;
  title: string;
  location: string;
  latitude: number;
  longitude: number;
  pagePrice: number;
  extraFees: number;
  planId: number;
}

const DEFAULT_PLANS = [
  { id: 1, label: "الخطة الشهرية (Monthly - رقم 1)" },
  { id: 2, label: "الخطة الفصلية (Quarterly - رقم 2)" },
  { id: 3, label: "الخطة السنوية (Yearly - رقم 3)" },
];

function CoordinatePicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  const hasLocatedRef = useRef(false);

  const map = useMapEvents({
    click(event) {
      onPick(
        Number(event.latlng.lat.toFixed(6)),
        Number(event.latlng.lng.toFixed(6)),
      );
    },
    locationfound(event) {
      onPick(
        Number(event.latlng.lat.toFixed(6)),
        Number(event.latlng.lng.toFixed(6)),
      );
      map.flyTo(event.latlng, map.getZoom());
    },
    locationerror() {
      // Keep default/manual coordinates when geolocation is unavailable or denied
    },
  });

  useEffect(() => {
    if (!hasLocatedRef.current) {
      hasLocatedRef.current = true;
      map.locate();
    }
  }, [map]);

  return <Marker position={[lat, lng]} />;
}

export async function signupLibraryAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const firstname = String(formData.get("firstname") ?? "").trim();
  const lastname = String(formData.get("lastname") ?? "").trim();

  const [error, response] = await to<
    ApiSuccessResponse<AuthTokenView>,
    UnifiedError
  >(
    authApi.signupLibrary({
      username: String(formData.get("username") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      ...(firstname ? { firstname } : {}),
      ...(lastname ? { lastname } : {}),
      title: String(formData.get("title") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      latitude: Number(formData.get("latitude")),
      longitude: Number(formData.get("longitude")),
      pagePrice: Number(formData.get("pagePrice")),
      extraFees: Number(formData.get("extraFees")),
      planId: Number(formData.get("planId")),
    }),
  );

  if (error || !response) {
    return {
      error: error?.message || "فشل تسجيل المكتبة، يرجى مراجعة الحقول.",
    };
  }

  saveTokens(response.data.accessToken, response.data.refreshToken);
  return redirect("/library/subscriptions");
}

export function LibrarySignupPage() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LibrarySignupFormValues>({
    defaultValues: {
      latitude: 33.5138,
      longitude: 36.2765,
      pagePrice: 100,
      extraFees: 0,
      planId: 1,
    },
  });

  const submit = useSubmit();
  const actionData = useActionData<{ error?: string } | undefined>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const mapRef = useRef<LeafletMap | null>(null);

  const lat = Number(watch("latitude")) || 33.5138;
  const lng = Number(watch("longitude")) || 36.2765;

  const onSubmit = (data: LibrarySignupFormValues) => {
    submit(
      {
        username: data.username,
        password: data.password,
        firstname: data.firstname ?? "",
        lastname: data.lastname ?? "",
        title: data.title,
        location: data.location,
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        pagePrice: String(data.pagePrice),
        extraFees: String(data.extraFees),
        planId: String(data.planId),
      },
      { method: "post" },
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-sm sm:p-8">
      <div className="mb-6 space-y-2 text-center">
        <Heading level={1} className="text-2xl sm:text-3xl">
          تسجيل مكتبة جديدة
        </Heading>
        <Text className="text-sm">
          أنشئ حساب مكتبتك واختر خطة الاشتراك؛ ستصبح المكتبة مرئية بعد تفعيلها من
          قبل الإدارة.
        </Text>
      </div>

      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-surface p-3 text-sm text-danger"
        >
          {actionData.error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-sm font-medium">
              اسم المستخدم
            </label>
            <Input
              id="username"
              autoComplete="username"
              {...register("username", {
                required: "اسم المستخدم مطلوب",
                minLength: { value: 3, message: "الحد الأدنى 3 أحرف" },
                maxLength: { value: 32, message: "الحد الأقصى 32 حرفاً" },
                pattern: {
                  value: /^[a-zA-Z0-9_.-]+$/,
                  message: "أحرف إنجليزية وأرقام و _ . - فقط",
                },
              })}
            />
            {errors.username && (
              <p className="text-xs text-danger">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium">
              كلمة المرور
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              {...register("password", {
                required: "كلمة المرور مطلوبة",
                minLength: { value: 8, message: "الحد الأدنى 8 أحرف" },
                maxLength: { value: 72, message: "الحد الأقصى 72 حرفاً" },
              })}
            />
            {errors.password && (
              <p className="text-xs text-danger">{errors.password.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="firstname" className="block text-sm font-medium">
              اسم المسؤول (اختياري)
            </label>
            <Input
              id="firstname"
              {...register("firstname", {
                maxLength: { value: 50, message: "الحد الأقصى 50 حرفاً" },
              })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="lastname" className="block text-sm font-medium">
              الكنية (اختياري)
            </label>
            <Input
              id="lastname"
              {...register("lastname", {
                maxLength: { value: 50, message: "الحد الأقصى 50 حرفاً" },
              })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="title" className="block text-sm font-medium">
            اسم المكتبة
          </label>
          <Input
            id="title"
            placeholder="مثال: مكتبة النور للطباعة"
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
            العنوان التفصيلي
          </label>
          <Input
            id="location"
            placeholder="المدينة، الشارع..."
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

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="block text-sm font-medium">
              تحديد موقع المكتبة على الخريطة (انقر لاختيار الموقع)
            </span>
            <Button
              type="button"
              onClick={() => mapRef.current?.locate()}
              className="gap-1.5 border border-slate-200/90 bg-background px-3 py-1.5 text-xs text-foreground hover:bg-neutral-surface"
            >
              <LocateFixed size={14} aria-hidden="true" />
              الانتقال إلى موقعي
            </Button>
          </div>
          <div className="h-52 w-full overflow-hidden rounded-xl border border-slate-200/90">
            <MapContainer
              ref={mapRef}
              center={[lat, lng]}
              zoom={13}
              className="h-full w-full"
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <CoordinatePicker
                lat={lat}
                lng={lng}
                onPick={(pickedLat, pickedLng) => {
                  setValue("latitude", pickedLat, { shouldValidate: true });
                  setValue("longitude", pickedLng, { shouldValidate: true });
                }}
              />
            </MapContainer>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="latitude" className="block text-sm font-medium">
              خط العرض (Latitude)
            </label>
            <Input
              id="latitude"
              type="number"
              step="any"
              {...register("latitude", {
                required: "خط العرض مطلوب",
                valueAsNumber: true,
                min: { value: -90, message: "يجب أن يكون بين -90 و 90" },
                max: { value: 90, message: "يجب أن يكون بين -90 و 90" },
              })}
            />
            {errors.latitude && (
              <p className="text-xs text-danger">{errors.latitude.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="longitude" className="block text-sm font-medium">
              خط الطول (Longitude)
            </label>
            <Input
              id="longitude"
              type="number"
              step="any"
              {...register("longitude", {
                required: "خط الطول مطلوب",
                valueAsNumber: true,
                min: { value: -180, message: "يجب أن يكون بين -180 و 180" },
                max: { value: 180, message: "يجب أن يكون بين -180 و 180" },
              })}
            />
            {errors.longitude && (
              <p className="text-xs text-danger">{errors.longitude.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="pagePrice" className="block text-sm font-medium">
              سعر الصفحة (ل.س)
            </label>
            <Input
              id="pagePrice"
              type="number"
              {...register("pagePrice", {
                required: "سعر الصفحة مطلوب",
                valueAsNumber: true,
                min: { value: 0, message: "لا يمكن أن يكون سالباً" },
              })}
            />
            {errors.pagePrice && (
              <p className="text-xs text-danger">{errors.pagePrice.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="extraFees" className="block text-sm font-medium">
              رسوم إضافية (ل.س)
            </label>
            <Input
              id="extraFees"
              type="number"
              {...register("extraFees", {
                required: "الرسوم الإضافية مطلوبة",
                valueAsNumber: true,
                min: { value: 0, message: "لا يمكن أن تكون سالبة" },
              })}
            />
            {errors.extraFees && (
              <p className="text-xs text-danger">{errors.extraFees.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="planId" className="block text-sm font-medium">
              رقم خطة الاشتراك
            </label>
            <Input
              id="planId"
              type="number"
              list="default-plans"
              {...register("planId", {
                required: "رقم الخطة مطلوب",
                valueAsNumber: true,
                min: { value: 1, message: "رقم الخطة يجب أن يكون موجباً" },
              })}
            />
            <datalist id="default-plans">
              {DEFAULT_PLANS.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.label}
                </option>
              ))}
            </datalist>
            {errors.planId && (
              <p className="text-xs text-danger">{errors.planId.message}</p>
            )}
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full py-2.5">
          {isSubmitting ? "جارٍ تسجيل المكتبة..." : "تسجيل المكتبة"}
        </Button>
      </form>

      <div className="mt-6 border-t border-secondary pt-4 text-center text-sm text-muted">
        لديك حساب مكتبة بالفعل؟{" "}
        <TextLink to="/auth/login/library" className="px-1">
          تسجيل دخول المكتبة
        </TextLink>
      </div>
    </section>
  );
}

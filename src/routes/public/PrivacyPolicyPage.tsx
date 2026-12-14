import { ShieldCheck } from "lucide-react";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { Text } from "../../shared/components/ui/Text";

export function PrivacyPolicyPage() {
  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle
          Icon={ShieldCheck}
          title="سياسة الخصوصية وشروط اشتراكات المكتبات"
        />
        <Text>
          توضح هذه الصفحة كيفية التعامل مع بيانات المستخدمين والشروط المنظمة
          لاشتراكات المكتبات على منصة بكسل.
        </Text>
      </header>

      <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-secondary p-4 shadow-sm sm:space-y-8 sm:p-8">
        <section className="space-y-3">
          <Heading level={2}>شروط الاستخدام — اشتراكات المكتبات</Heading>
          <Text>
            تحكم هذه الشروط اشتراكات المكتبات المعتمدة على المنصة:
          </Text>
          <ul className="list-disc space-y-2 pr-6 text-muted" dir="rtl">
            <li>
              <strong>تفعيل الاشتراك:</strong> تسجل المكتبات وتطلب الاشتراك في
              إحدى الخطط المتاحة. تبقى المكتبة مخفية وغير نشطة إلى أن يقوم أحد
              المشرفين بتفعيل الاشتراك يدوياً (تتم معالجة الدفع خارج النظام).
            </li>
            <li>
              <strong>تراكم فترات التجديد:</strong> يبدأ الاشتراك عند التفعيل
              لمدة الخطة المحددة. إذا كان لدى المكتبة فترة نشطة حالياً، فسيتم
              جدولة الاشتراك الجديد ليبدأ مباشرة عند انتهاء الاشتراك الحالي دون
              تداخل.
            </li>
            <li>
              <strong>انتهاء الاشتراك (لا يوجد إلغاء تنشيط يدوي):</strong> بمجرد
              تفعيل الاشتراك لا يمكن تعطيله يدوياً، بل يبقى فعالاً حتى ينتهي
              تلقائياً بنهاية المدة المدفوعة، لضمان حصول المكتبة على كامل المدة.
            </li>
            <li>
              <strong>الطلبات قيد الانتظار:</strong> يمكن للمكتبة إلغاء طلب
              الاشتراك طالما لا يزال قيد الانتظار، كما يمكن للمشرف رفضه قبل بدء
              الفترة النشطة.
            </li>
            <li>
              <strong>الحظر الإداري:</strong> لإيقاف مكتبة مخالفة للسياسات بشكل
              فوري، يحق للمشرف حظر الحساب، مما يخفي المكتبة ويمنع الوصول فوراً دون
              تعديل سجل الاشتراك السابق.
            </li>
            <li>
              <strong>الظهور في المنصة:</strong> تكون المكتبة مرئية للمستخدمين
              فقط عندما يكون حسابها نشطاً ولديها اشتراك فعال، وتُزال تلقائياً
              من القوائم عند انتهاء الاشتراك حتى تفعيل اشتراك جديد.
            </li>
          </ul>
        </section>

        <section className="space-y-3 border-t border-slate-200/80 pt-6">
          <Heading level={2}>سياسة الخصوصية</Heading>
          <ul className="list-disc space-y-2 pr-6 text-muted" dir="rtl">
            <li>
              <strong>البيانات التي نجمعها:</strong> نجمع معلومات الحساب الأساسية
              (اسم المستخدم، الاسم الاختياري، وبيانات الموقع والتسعير للمكتبات)
              إضافةً إلى سجل طلبات الطباعة والتقييمات.
            </li>
            <li>
              <strong>استخدام البيانات:</strong> تُستخدم البيانات حصراً لتنفيذ
              طلبات الطباعة، إرسال الإشعارات الفورية الخاصة بحالة الطلبات، وعرض
              المكتبات المتاحة على الخريطة.
            </li>
            <li>
              <strong>أمان الجلسات:</strong> نستخدم رموز وصول مؤقتة ورموز تحديث
              مشفرة ومخزنة بشكل آمن في متصفحك، ولا نشارك بياناتك الشخصية مع أطراف
              ثالثة خارج نطاق تنفيذ خدمة الطباعة.
            </li>
          </ul>
        </section>
      </div>
    </PageContainer>
  );
}

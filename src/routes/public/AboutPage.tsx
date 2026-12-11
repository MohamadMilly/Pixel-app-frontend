import { Info } from "lucide-react";
import { PageContainer } from "../../shared/components/layout/PageContainer";
import { PageTitle } from "../../shared/components/layout/PageTitle";
import { Heading } from "../../shared/components/ui/Heading";
import { Text } from "../../shared/components/ui/Text";
import { TextLink } from "../../shared/components/ui/TextLink";

export function AboutPage() {
  return (
    <PageContainer>
      <header className="mb-8 space-y-2">
        <PageTitle Icon={Info} title="حول منصة بكسل" />
        <Text>
          منصة رقمية متكاملة لربط القراء والطلاب بمكتبات الطباعة القريبة بسهولة
          وشفافية.
        </Text>
      </header>

      <div className="space-y-6 rounded-2xl border border-secondary bg-background p-6 shadow-sm sm:p-8">
        <section className="space-y-2">
          <Heading level={2}>ما هي منصة بكسل؟</Heading>
          <Text>
            تتيح منصة بكسل للمستخدمين تصفح الكتب المتاحة، مقارنة أسعار الطباعة
            بين المكتبات المشتركة، اختيار أقرب مكتبة عبر الخريطة التفاعلية،
            ومتابعة حالة الطلب خطوة بخطوة حتى استلام الكتاب وتقييم التجربة.
          </Text>
        </section>

        <section className="space-y-2">
          <Heading level={2}>للمكتبات والمطابع</Heading>
          <Text>
            توفر المنصة للمكتبات لوحة تحكم مخصصة لإدارة طلبات الطباعة الواردة،
            تحديد تسعيرة الصفحة والرسوم الإضافية، وإدارة خطط الاشتراك الشهرية أو
            السنوية.
          </Text>
        </section>

        <section className="border-t border-secondary pt-5">
          <Text className="font-semibold text-foreground">
            تم إنشاء هذا التطبيق بواسطة المهندسين: مروان نويلاتي ومحمد كشول مللي
          </Text>
          <div className="mt-3">
            <TextLink to="/privacy" className="px-0">
              الاطلاع على سياسة الخصوصية وشروط الاستخدام
            </TextLink>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}

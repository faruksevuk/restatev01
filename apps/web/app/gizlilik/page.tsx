import type { Metadata } from "next";
import { Wordmark } from "@/components/brand";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line px-6 py-4">
        <div className="mx-auto max-w-3xl">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="eyebrow mb-2">Gizlilik</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          KVKK Aydınlatma Metni
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-muted">
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında,
            ilan sayfalarındaki iletişim formu aracılığıyla paylaştığınız kişisel
            verileriniz aşağıda açıklanan çerçevede işlenmektedir.
          </p>
          <div>
            <h2 className="mb-1.5 font-medium text-ink">İşlenen veriler</h2>
            <p>
              Ad soyad, telefon numarası ve tarafınızca iletilen mesaj içeriği.
            </p>
          </div>
          <div>
            <h2 className="mb-1.5 font-medium text-ink">İşleme amacı</h2>
            <p>
              Talebinizin ilgili emlak danışmanına iletilmesi ve sizinle
              iletişime geçilmesi amacıyla işlenir.
            </p>
          </div>
          <div>
            <h2 className="mb-1.5 font-medium text-ink">Aktarım</h2>
            <p>
              Verileriniz yalnızca ilgili ilanın danışmanına iletilir; üçüncü
              taraflarla pazarlama amacıyla paylaşılmaz.
            </p>
          </div>
          <div>
            <h2 className="mb-1.5 font-medium text-ink">Saklama süresi</h2>
            <p>
              Talebin sonuçlandırılması için gereken süre boyunca saklanır ve
              amaç ortadan kalktığında silinir.
            </p>
          </div>
          <div>
            <h2 className="mb-1.5 font-medium text-ink">Haklarınız</h2>
            <p>
              KVKK md. 11 uyarınca verilerinize erişme, düzeltilmesini veya
              silinmesini talep etme haklarına sahipsiniz.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

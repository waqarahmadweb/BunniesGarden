import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { ChatIcon } from '@/components/ui/icons';
import { siteSettings } from '@/lib/settings';
import { whatsappLink } from '@/lib/whatsapp';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('PrivacyPage');
  return { title: t('title'), description: t('intro') };
}

const parts = ['what', 'why', 'who', 'visits', 'delete'] as const;

export default async function PrivacyPage() {
  const t = await getTranslations('PrivacyPage');
  const tHeader = await getTranslations('Header');
  const contact = await siteSettings();

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />
      <div className="mx-auto flex max-w-(--container-prose) flex-col gap-8 px-6 pt-4 pb-20">
        {parts.map((part) => (
          <section key={part} className="flex flex-col gap-2">
            <h2 className="font-display text-h2">{t(`${part}.title`)}</h2>
            <p className="text-body text-muted">{t(`${part}.text`)}</p>
          </section>
        ))}
        <a
          href={whatsappLink(contact.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 self-start rounded-full bg-whatsapp px-6 py-3 text-body font-bold text-white"
        >
          <ChatIcon className="size-5" />
          {tHeader('whatsapp')}
        </a>
      </div>
    </>
  );
}

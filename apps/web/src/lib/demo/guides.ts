// Sample care guides until the blog is built (roadmap step 5). Delete this
// file when guides load from the database.
import type { Locale } from '@/i18n/routing';
import type { Localized } from './rabbits';

type Section = { heading: Localized; text: Localized };

export type DemoGuide = {
  id: string;
  // The guide's page address: /guides/<slug>.
  slug: string;
  title: Localized;
  summary: Localized;
  minutes: number;
  // A YouTube video id, or null until the video is filmed.
  videoId: string | null;
  // The guide has a video planned: shows the "With video" tag.
  video: boolean;
  sections: Section[];
};

export const demoGuides: DemoGuide[] = [
  {
    id: 'g1',
    slug: 'first-week-at-home',
    title: {
      en: 'Your rabbit’s first week at home',
      ur: 'گھر میں آپ کے خرگوش کا پہلا ہفتہ',
    },
    summary: {
      en: 'A calm start makes a happy rabbit. What to set up, and what to leave alone.',
      ur: 'پرسکون آغاز خوش خرگوش بناتا ہے۔ کیا تیار کریں، اور کس چیز کو نہ چھیڑیں۔',
    },
    minutes: 6,
    videoId: null,
    video: true,
    sections: [
      {
        heading: { en: 'Before they arrive', ur: 'آنے سے پہلے' },
        text: {
          en: 'Set up a quiet corner away from loud TVs and other pets. Put down a box or pen, fresh hay, a water bowl and a small hide house.',
          ur: 'شور والے ٹی وی اور دوسرے جانوروں سے دور ایک پرسکون کونا تیار کریں۔ ایک ڈبہ یا پنجرہ، تازہ گھاس، پانی کا پیالہ اور چھپنے کے لیے چھوٹا گھر رکھیں۔',
        },
      },
      {
        heading: { en: 'The first days', ur: 'پہلے چند دن' },
        text: {
          en: 'Keep the same food they ate here, and change it slowly over two weeks. Sit near them and let them come to you instead of picking them up.',
          ur: 'وہی خوراک دیں جو یہاں کھاتے تھے، اور دو ہفتوں میں آہستہ آہستہ بدلیں۔ انہیں اٹھانے کے بجائے پاس بیٹھیں اور انہیں خود آنے دیں۔',
        },
      },
      {
        heading: { en: 'What to avoid', ur: 'کن چیزوں سے بچیں' },
        text: {
          en: 'Never bathe a rabbit: it scares them and can make them ill. Do not leave them in hot sun, and keep wires out of reach because they love to chew.',
          ur: 'خرگوش کو کبھی نہ نہلائیں: اس سے وہ ڈرتے اور بیمار ہو سکتے ہیں۔ تیز دھوپ میں نہ چھوڑیں، اور تاریں دور رکھیں کیونکہ انہیں چبانا بہت پسند ہے۔',
        },
      },
    ],
  },
  {
    id: 'g2',
    slug: 'what-to-feed',
    title: {
      en: 'What to feed, and what never to feed',
      ur: 'کیا کھلائیں، اور کیا کبھی نہ کھلائیں',
    },
    summary: {
      en: 'Hay first, greens every day, treats only a little. And the foods that make rabbits ill.',
      ur: 'سب سے پہلے گھاس، روز سبزیاں، اور تھوڑی سی ٹریٹ۔ اور وہ چیزیں جو خرگوش کو بیمار کرتی ہیں۔',
    },
    minutes: 8,
    videoId: null,
    video: false,
    sections: [
      {
        heading: { en: 'Hay, all day', ur: 'گھاس، سارا دن' },
        text: {
          en: 'Most of what a rabbit eats should be dry hay. It keeps their teeth short and their tummy working. Keep it in reach at all times.',
          ur: 'خرگوش کی زیادہ تر خوراک سوکھی گھاس ہونی چاہیے۔ اس سے دانت چھوٹے اور پیٹ ٹھیک رہتا ہے۔ ہر وقت پہنچ میں رکھیں۔',
        },
      },
      {
        heading: { en: 'Fresh greens and pellets', ur: 'تازہ سبزیاں اور دانے' },
        text: {
          en: 'Give a handful of washed greens each day, such as coriander, mint and dark lettuce. Add a small amount of rabbit pellets, and fresh water always.',
          ur: 'روز ایک مٹھی دھلی ہوئی سبزیاں دیں، جیسے دھنیا، پودینہ اور گہرے رنگ کا سلاد۔ تھوڑے سے خرگوش کے دانے، اور ہر وقت تازہ پانی۔',
        },
      },
      {
        heading: { en: 'Never feed these', ur: 'یہ کبھی نہ کھلائیں' },
        text: {
          en: 'Chocolate, bread, biscuits, onion, garlic and pale iceberg lettuce. Carrots and fruit are sugary: a small piece as a treat only.',
          ur: 'چاکلیٹ، روٹی، بسکٹ، پیاز، لہسن اور پیلا آئس برگ سلاد۔ گاجر اور پھل میں چینی زیادہ ہے: صرف تھوڑا سا ٹکڑا بطور ٹریٹ۔',
        },
      },
    ],
  },
  {
    id: 'g3',
    slug: 'trimming-nails',
    title: {
      en: 'Trimming nails without stress',
      ur: 'بغیر پریشانی کے ناخن کاٹنا',
    },
    summary: {
      en: 'How often, how much to cut, and how to keep your rabbit calm while you do it.',
      ur: 'کتنی بار، کتنا کاٹیں، اور کاٹتے وقت خرگوش کو پرسکون کیسے رکھیں۔',
    },
    minutes: 4,
    videoId: null,
    video: true,
    sections: [
      {
        heading: { en: 'How often', ur: 'کتنی بار' },
        text: {
          en: 'Check the nails every month. Most rabbits need a trim every four to six weeks, more often if they live on soft floors.',
          ur: 'ہر مہینے ناخن دیکھیں۔ زیادہ تر خرگوشوں کو ہر چار سے چھ ہفتے بعد کاٹنے کی ضرورت ہوتی ہے، نرم فرش پر رہیں تو جلدی۔',
        },
      },
      {
        heading: { en: 'Find the quick', ur: 'اندر کی رگ پہچانیں' },
        text: {
          en: 'Inside each nail is a pink line with a vein. Cut only the clear tip a little before it. On dark nails, cut a tiny bit at a time.',
          ur: 'ہر ناخن کے اندر ایک گلابی لکیر ہوتی ہے جس میں رگ ہے۔ اس سے تھوڑا پہلے صرف شفاف سرا کاٹیں۔ گہرے ناخنوں پر تھوڑا تھوڑا کاٹیں۔',
        },
      },
      {
        heading: { en: 'Keep them calm', ur: 'انہیں پرسکون رکھیں' },
        text: {
          en: 'Work with two people: one holds the rabbit close on a towel, one trims. Keep a little cornflour near: pressed on a nail, it stops bleeding.',
          ur: 'دو لوگ مل کر کریں: ایک تولیے پر خرگوش کو پاس پکڑے، دوسرا کاٹے۔ تھوڑا کارن فلور پاس رکھیں: ناخن پر لگانے سے خون رک جاتا ہے۔',
        },
      },
    ],
  },
];

// The guides in one language, for lists and guide pages.
export function guidesIn(locale: Locale) {
  return demoGuides.map((guide) => ({
    id: guide.id,
    slug: guide.slug,
    title: guide.title[locale],
    summary: guide.summary[locale],
    minutes: guide.minutes,
    videoId: guide.videoId,
    video: guide.video,
    sections: guide.sections.map((section) => ({
      heading: section.heading[locale],
      text: section.text[locale],
    })),
  }));
}

export type LocalGuide = ReturnType<typeof guidesIn>[number];

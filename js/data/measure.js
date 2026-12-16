// Measuring: know where you start and whether a change helped.

export default {
  id: 'measure',
  title: 'Measure and verify',
  summary: 'Use real-user data to decide what to fix, and lab tests to check each change.',
  items: [
    {
      id: 'real-user-data',
      title: 'Check Core Web Vitals from real visitors',
      impact: 'high',
      metrics: ['LCP', 'CLS', 'INP'],
      why: 'Lab scores change from run to run and do not match your customers\' phones and networks. Real-user data is what search engines use, and it tells you which metric actually needs work.',
      steps: [
        'In Shopify admin, open Online Store > Themes and the web performance report (Core Web Vitals from real visits).',
        'Check the "Discover what your real users are experiencing" section of PageSpeed Insights for your home, a collection and a product URL.',
        'Write down LCP, CLS and INP for mobile before you change anything.',
      ],
    },
    {
      id: 'test-key-templates',
      title: 'Test the home, collection, product and cart pages on mobile',
      impact: 'medium',
      metrics: ['LCP', 'CLS', 'INP'],
      why: 'Each template has different sections and apps. Most visits from ads land on product and collection pages, not the home page.',
      steps: [
        'Run PageSpeed Insights (mobile) on one URL of each template, three times, and keep the median.',
        'In DevTools, use the Performance panel with 4x CPU slowdown to feel what a mid-range phone feels.',
        'Test with your real apps enabled, on the published theme or a preview link.',
      ],
    },
    {
      id: 'one-change-at-a-time',
      title: 'Change one thing at a time and keep a log',
      impact: 'low',
      metrics: ['LCP', 'CLS', 'INP'],
      why: 'When five changes ship together you cannot tell which one helped, or which one broke the add to cart button.',
      steps: [
        'Duplicate the theme, make one change, preview, measure, publish.',
        'Keep a short log: date, change, before and after numbers.',
        'Real-user data takes up to 28 days to fully reflect a change, so compare trends, not single days.',
      ],
    },
  ],
};

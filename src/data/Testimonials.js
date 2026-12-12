/**
 * Testimonials data for the Swapno Tech home page.
 *
 * ALL ENTRIES BELOW ARE DEMO / PLACEHOLDER CONTENT for layout testing.
 * They are not real customer reviews or endorsements.
 *
 * To replace with real content later:
 *   1. Put real assets in /public/images/testimonials and /public/videos/testimonials
 *   2. Update the fields of an entry (or add a new one)
 *   3. Set isDemo to false (the "Demo content" label disappears automatically)
 *
 * mediaType:
 *   "image" -> uses clientImage (portrait) on the left
 *   "logo"  -> uses companyLogo (large brand visual) on the left
 *   "video" -> uses mediaUrl (video file) + posterImage on the left
 *
 * Missing images/videos never break the UI. A placeholder state is shown instead.
 */

export const TESTIMONIALS = [
  {
    id: 'hamar',
    isDemo: true,
    companyName: 'HAMAR Electronics',
    companyLogo: '/images/testimonials/hamar-logo.png',
    clientName: 'Demo Client One',
    clientRole: 'Business Owner',
    clientImage: '/images/testimonials/client-one.jpg',
    mediaType: 'video',
    mediaUrl: '/videos/testimonials/hamar-review.mp4',
    posterImage: '/images/testimonials/hamar-poster.jpg',
    videoDuration: '1:24',
    review:
      'Demo testimonial content for layout testing only. Replace this text with a real review once the client has shared and approved it.',
  },
  {
    id: 'dhaka-flower-tub',
    isDemo: true,
    companyName: 'Dhaka Flower Tub',
    companyLogo: '/images/testimonials/dhaka-flower-tub-logo.png',
    clientName: 'Demo Client Two',
    clientRole: 'Founder',
    clientImage: '/images/testimonials/client-two.jpg',
    mediaType: 'image',
    mediaUrl: '',
    posterImage: '',
    videoDuration: '',
    review:
      'Placeholder review text for a portrait based testimonial. This sample is intentionally a little longer so the right column can be checked with a medium length paragraph, line wrapping and spacing on every screen size.',
  },
  {
    id: 'swapno-digital',
    isDemo: true,
    companyName: 'Swapno Digital',
    companyLogo: '/images/testimonials/swapno-digital-logo.png',
    clientName: 'Demo Client Three',
    clientRole: 'Marketing Manager',
    clientImage: '/images/testimonials/client-three.jpg',
    mediaType: 'logo',
    mediaUrl: '',
    posterImage: '',
    videoDuration: '',
    review:
      'Short demo review for a logo based testimonial. Layout testing only.',
  },
  {
    id: 'creative-business',
    isDemo: true,
    companyName: 'Creative Business',
    companyLogo: '/images/testimonials/creative-business-logo.png',
    clientName: 'Demo Client Four',
    clientRole: 'Creative Director',
    clientImage: '/images/testimonials/client-four.jpg',
    mediaType: 'image',
    mediaUrl: '',
    posterImage: '',
    videoDuration: '',
    review:
      'Demo content for layout testing. This entry exists to check a second portrait testimonial and how the carousel behaves when several items sit side by side. Replace it with a real, approved review before launch.',
  },
  {
    id: 'modern-solutions',
    isDemo: true,
    companyName: 'Modern Solutions',
    companyLogo: '/images/testimonials/modern-solutions-logo.png',
    clientName: 'Demo Client Five',
    clientRole: 'Operations Lead',
    clientImage: '/images/testimonials/client-five.jpg',
    mediaType: 'video',
    mediaUrl: '/videos/testimonials/modern-solutions-review.mp4',
    posterImage: '/images/testimonials/modern-solutions-poster.jpg',
    videoDuration: '0:58',
    review:
      'Demo testimonial for a second video entry. Placeholder text only, used to confirm that switching between clients pauses the previous video and keeps both columns balanced.',
  },
];
import type { PromptTemplate } from '@/types';

/**
 * Pre-built prompt templates for common component patterns
 */
export const promptTemplates: PromptTemplate[] = [
  // Hero Sections
  {
    id: 'hero-simple',
    name: 'Simple Hero',
    description: 'Clean hero section with headline, subtitle, and CTA button',
    prompt: 'Create a modern hero section with a bold headline, supporting subtitle, and a prominent call-to-action button. Include subtle background styling.',
    category: 'hero',
  },
  {
    id: 'hero-split',
    name: 'Split Hero',
    description: 'Two-column hero with text on left, image placeholder on right',
    prompt: 'Create a split hero section with compelling copy on the left side and an image placeholder on the right. Include primary and secondary CTA buttons.',
    category: 'hero',
  },
  {
    id: 'hero-centered',
    name: 'Centered Hero',
    description: 'Centered hero with gradient background and feature highlights',
    prompt: 'Create a centered hero section with a gradient background, large headline, description, email signup form, and small feature highlights below.',
    category: 'hero',
  },

  // Cards
  {
    id: 'card-product',
    name: 'Product Card',
    description: 'E-commerce style product card with image, price, and actions',
    prompt: 'Create a product card component with an image area, product name, price, rating stars, and add-to-cart button. Include hover effects.',
    category: 'cards',
  },
  {
    id: 'card-profile',
    name: 'Profile Card',
    description: 'User profile card with avatar, bio, and social links',
    prompt: 'Create a profile card with avatar, name, role/title, short bio, and social media icon links. Use a clean, professional design.',
    category: 'cards',
  },
  {
    id: 'card-feature',
    name: 'Feature Card',
    description: 'Feature highlight card with icon, title, and description',
    prompt: 'Create a feature card with an icon, title, and description. Include subtle hover animation and a "Learn more" link.',
    category: 'cards',
  },

  // Navigation
  {
    id: 'nav-header',
    name: 'Header Nav',
    description: 'Responsive header with logo, nav links, and CTA',
    prompt: 'Create a responsive header navigation with logo, navigation links, and a CTA button. Include a mobile hamburger menu.',
    category: 'navigation',
  },
  {
    id: 'nav-sidebar',
    name: 'Sidebar Nav',
    description: 'Vertical sidebar navigation with icons and sections',
    prompt: 'Create a sidebar navigation with icon+label menu items, collapsible sections, and an active state indicator.',
    category: 'navigation',
  },
  {
    id: 'nav-tabs',
    name: 'Tab Navigation',
    description: 'Horizontal tabs with underline indicator',
    prompt: 'Create a horizontal tab navigation component with smooth animated underline indicator. Include example tab content.',
    category: 'navigation',
  },

  // Forms
  {
    id: 'form-login',
    name: 'Login Form',
    description: 'Login form with email, password, and social auth options',
    prompt: 'Create a login form with email and password fields, remember me checkbox, forgot password link, submit button, and social login options (Google, GitHub).',
    category: 'forms',
  },
  {
    id: 'form-contact',
    name: 'Contact Form',
    description: 'Contact form with name, email, message, and validation',
    prompt: 'Create a contact form with name, email, subject, and message fields. Include inline validation styling and a submit button with loading state.',
    category: 'forms',
  },
  {
    id: 'form-newsletter',
    name: 'Newsletter Signup',
    description: 'Inline email signup with button',
    prompt: 'Create an inline newsletter signup component with email input and subscribe button. Include success and error states.',
    category: 'forms',
  },

  // Pricing
  {
    id: 'pricing-cards',
    name: 'Pricing Cards',
    description: 'Three-tier pricing comparison with features list',
    prompt: 'Create a pricing section with three tiers (Basic, Pro, Enterprise). Each card should have price, feature list with checkmarks, and CTA button. Highlight the recommended plan.',
    category: 'pricing',
  },
  {
    id: 'pricing-toggle',
    name: 'Pricing Toggle',
    description: 'Pricing with monthly/yearly toggle and savings badge',
    prompt: 'Create a pricing component with monthly/yearly toggle, showing savings percentage for yearly. Include two pricing tiers with feature comparison.',
    category: 'pricing',
  },

  // Features
  {
    id: 'features-grid',
    name: 'Features Grid',
    description: '2x3 grid of feature cards with icons',
    prompt: 'Create a features section with a 2x3 grid of feature cards. Each card should have an icon, title, and short description. Use consistent spacing and alignment.',
    category: 'features',
  },
  {
    id: 'features-alternating',
    name: 'Alternating Features',
    description: 'Feature sections alternating image left/right',
    prompt: 'Create an alternating features section with 3 rows. Each row has an image on one side and feature details on the other, alternating sides.',
    category: 'features',
  },

  // Other
  {
    id: 'testimonial-carousel',
    name: 'Testimonial Carousel',
    description: 'Customer testimonials with avatar and quote',
    prompt: 'Create a testimonial carousel with customer photo, quote, name, and company. Include navigation dots and subtle slide animation.',
    category: 'other',
  },
  {
    id: 'stats-section',
    name: 'Stats Section',
    description: 'Key metrics display with large numbers',
    prompt: 'Create a stats section showing 4 key metrics with large animated numbers, labels, and optional trend indicators.',
    category: 'other',
  },
  {
    id: 'footer-full',
    name: 'Full Footer',
    description: 'Multi-column footer with links and newsletter',
    prompt: 'Create a full-width footer with logo, 4 columns of links (Product, Company, Resources, Legal), newsletter signup, and copyright bar with social icons.',
    category: 'other',
  },
];

/**
 * Get templates by category
 */
export function getTemplatesByCategory(category: PromptTemplate['category']): PromptTemplate[] {
  return promptTemplates.filter((t) => t.category === category);
}

/**
 * Get all unique categories
 */
export function getCategories(): PromptTemplate['category'][] {
  return [...new Set(promptTemplates.map((t) => t.category))];
}

/**
 * Search templates by name or description
 */
export function searchTemplates(query: string): PromptTemplate[] {
  const lower = query.toLowerCase();
  return promptTemplates.filter(
    (t) =>
      t.name.toLowerCase().includes(lower) ||
      t.description.toLowerCase().includes(lower) ||
      t.prompt.toLowerCase().includes(lower)
  );
}

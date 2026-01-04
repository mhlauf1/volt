import type { RiffSuggestion } from '@/types';

export function getRiffSuggestions(code: string): RiffSuggestion[] {
  const suggestions: RiffSuggestion[] = [];

  // Analyze code to suggest relevant riffs
  const codeLC = code.toLowerCase();

  // Check for missing hover effects
  if (!code.includes('hover:')) {
    suggestions.push({
      id: 'hover',
      label: 'Add hover effects',
      instruction: 'Add subtle hover animations and transitions to all interactive elements like buttons and links',
    });
  }

  // Check for missing animations
  if (!code.includes('animate-') && !code.includes('transition-') && !codeLC.includes('motion')) {
    suggestions.push({
      id: 'animation',
      label: 'Add animations',
      instruction: 'Add smooth entrance animations and micro-interactions to enhance the user experience',
    });
  }

  // Check for dark mode support
  if (!code.includes('dark:')) {
    suggestions.push({
      id: 'dark-mode',
      label: 'Add dark mode',
      instruction: 'Add dark mode variants using Tailwind dark: modifier for all colors and backgrounds',
    });
  }

  // Check for responsive design
  if (!code.includes('md:') && !code.includes('lg:') && !code.includes('sm:')) {
    suggestions.push({
      id: 'responsive',
      label: 'Make responsive',
      instruction: 'Add responsive breakpoints to ensure the component looks great on mobile, tablet, and desktop',
    });
  }

  // Check for icons
  if (!code.includes('lucide-react') && !code.includes('Icon')) {
    suggestions.push({
      id: 'icons',
      label: 'Add icons',
      instruction: 'Add relevant icons from lucide-react to enhance visual communication',
    });
  }

  // Check for shadow/depth
  if (!code.includes('shadow')) {
    suggestions.push({
      id: 'depth',
      label: 'Add depth',
      instruction: 'Add subtle shadows and depth to create visual hierarchy',
    });
  }

  // Always include these common suggestions if we have room
  const commonSuggestions: RiffSuggestion[] = [
    {
      id: 'simplify',
      label: 'Simplify',
      instruction: 'Simplify the design by reducing visual complexity while maintaining functionality',
    },
    {
      id: 'bolder',
      label: 'Make bolder',
      instruction: 'Make the design more bold and impactful with stronger colors and typography',
    },
    {
      id: 'spacing',
      label: 'Improve spacing',
      instruction: 'Refine the spacing and padding for better visual balance and readability',
    },
  ];

  // Add common suggestions if we haven't reached 6 yet
  for (const suggestion of commonSuggestions) {
    if (suggestions.length >= 6) break;
    if (!suggestions.some((s) => s.id === suggestion.id)) {
      suggestions.push(suggestion);
    }
  }

  return suggestions.slice(0, 6);
}

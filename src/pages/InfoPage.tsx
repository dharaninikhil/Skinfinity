// src/pages/InfoPage.tsx
import { ArrowLeft } from 'lucide-react';

type InfoPageProps = {
  slug: string;
  onNavigate: (page: string) => void;
};

const INFO_PAGES: Record<string, { title: string; body: string }> = {
  terms: {
    title: 'Terms',
    body: 'Terms of service for Skinfinity. This is a placeholder page — the production version should contain the actual terms of use, including billing, returns and liability.',
  },
  privacy: {
    title: 'Privacy',
    body: 'Privacy policy for Skinfinity. This is a placeholder page — the production version should describe what data is collected (accounts, wishlists) and how it is used.',
  },
  help: {
    title: 'Help & FAQs',
    body: 'Help & FAQs for Skinfinity. This is a placeholder page — the production version should answer common questions about shipping, returns, and account management.',
  },
  shipping: {
    title: 'Shipping',
    body: 'Shipping information for Skinfinity. This is a placeholder page — the production version should describe delivery times, fee policy and any restrictions.',
  },
  returns: {
    title: 'Returns',
    body: 'Returns policy for Skinfinity. This is a placeholder page — the production version should describe the return window, condition requirements and exchange process.',
  },
  contact: {
    title: 'Contact Us',
    body: 'Contact information for Skinfinity. This is a placeholder page — the production version should list a support email or phone number and a form.',
  },
};

export default function InfoPage({ slug, onNavigate }: InfoPageProps) {
  const info = INFO_PAGES[slug] ?? {
    title: 'Page',
    body: 'This section is not available yet.',
  };

  return (
    <div className="min-h-screen bg-white py-20 px-6">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-8 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{info.title}</h1>
        <p className="text-gray-600 leading-relaxed">{info.body}</p>
      </div>
    </div>
  );
}

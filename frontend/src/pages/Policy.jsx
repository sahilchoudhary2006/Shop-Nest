import { useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';

const POLICY_CONTENT = {
  terms: {
    title: 'Terms & Conditions',
    summary:
      'Orders placed on ShopNest are subject to product availability and server-side payment verification through Razorpay.',
  },
  privacy: {
    title: 'Privacy Policy',
    summary:
      'ShopNest stores only essential account, delivery, and order records required to fulfill your purchases. Passwords are encrypted and never stored in plain text.',
  },
  returns: {
    title: 'Return Policy',
    summary:
      'Unused items in original packaging may be requested for return within 7 days of delivery by contacting support@shopnest.store with your Order ID.',
  },
  cookies: {
    title: 'Cookie Policy',
    summary:
      'ShopNest uses local browser storage to preserve your shopping cart and active authentication session across refreshes.',
  },
  shipping: {
    title: 'Shipping Policy',
    summary:
      'Orders are processed and dispatched within 1–2 business days across India. Tracking and order updates are viewable anytime in My Orders.',
  },
  corporate: {
    title: 'Corporate',
    summary:
      'ShopNest is an editorial retail destination built around thoughtfully curated essentials and transparent digital commerce.',
  },
  'in-store': {
    title: 'In-Store Policy',
    summary:
      'All online prices are displayed in INR and include transparent item totals verified server-side prior to Razorpay checkout.',
  },
};

export default function Policy() {
  const { slug } = useParams();
  const policy = POLICY_CONTENT[slug] || {
    title: 'ShopNest Policies',
    summary: 'Review our terms, privacy, shipping, and return guidelines below.',
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <BackButton label="Go Back" fallback="/" />

        <h1 className="font-editorial mt-5 text-3xl font-semibold text-[#141413] sm:text-4xl">
          {policy.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5C5A55] sm:text-base">{policy.summary}</p>

        <div className="mt-10 rounded-2xl border border-[#E7E4DD] bg-white p-6 text-xs leading-relaxed text-[#5C5A55]">
          <p className="font-semibold uppercase tracking-wider text-[#141413]">Need Assistance?</p>
          <p className="mt-2">
            Reach out to <span className="font-medium text-[#141413]">support@shopnest.store</span>{' '}
            Monday through Saturday, 9 AM – 6 PM IST.
          </p>
        </div>
      </div>
    </MainLayout>
  );
}

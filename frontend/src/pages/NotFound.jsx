import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import BackButton from '../components/BackButton';

export default function NotFound() {
  return (
    <MainLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <BackButton label="Go Back" fallback="/" className="mb-4 ml-0" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B8863B]">
          404 Error
        </span>
        <h1 className="font-editorial mt-3 text-4xl font-semibold text-[#141413] sm:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-[#5C5A55]">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926]"
          >
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="rounded-full border border-[#E7E4DD] bg-white px-6 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9]"
          >
            Explore Shop
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}

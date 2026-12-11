import Navbar from '../components/Navbar';
import CategoryNav from '../components/CategoryNav';
import Footer from '../components/Footer';

export default function MainLayout({ header, footer, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF8] text-[#141413]">
      <div className="sticky top-0 z-40">
        {header !== undefined ? (
          header
        ) : (
          <>
            <Navbar />
            <CategoryNav />
          </>
        )}
      </div>
      <main className="flex-1">{children}</main>
      {footer !== undefined ? footer : <Footer />}
    </div>
  );
}

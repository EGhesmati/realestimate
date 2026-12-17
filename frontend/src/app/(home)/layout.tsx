import Navbar from '@/body/components/Navbar';
import Footer from '@/body/components/Footer';

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3EE] text-[#171F1C]">
      <Navbar />
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}

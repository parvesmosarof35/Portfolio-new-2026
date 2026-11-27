import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

export const dynamic = 'force-dynamic';

export default function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 animate-fade-in">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}

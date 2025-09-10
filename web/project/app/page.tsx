'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import About from '@/components/About';
import HowItWorks from '@/components/HowItWorks';
import BrowseStudents from '@/components/BrowseStudents';
import Impact from '@/components/Impact';
import Footer from '@/components/Footer';
import FloatingChatbot from '@/components/FloatingChatbot';
import ChatInterface from '@/components/ChatInterface';

// Assuming you've saved the code from the Canvas as this component
import PaymentGateway from '@/components/PaymentGateway'; 

export default function Home() {
  const [showPayment, setShowPayment] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const togglePaymentGateway = () => {
    setShowPayment(!showPayment);
  };

  const openChat = () => {
    setShowChat(true);
  };

  const closeChat = () => {
    setShowChat(false);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        
        {/* Your existing sections */}
        <BrowseStudents />
        <Impact />
        

        
        {/* Conditional rendering of the Payment Gateway */}
        {showPayment && <PaymentGateway />}

      </main>
      <Footer />
      
      {/* Chat Interface Modal */}
      {showChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl h-[80vh] relative">
            <button
              onClick={closeChat}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
            >
              ✕
            </button>
            <ChatInterface className="h-full" />
          </div>
        </div>
      )}
      
      {/* Floating Chat Icon */}
      <FloatingChatbot onOpenChat={openChat} />
    </div>
  );
}
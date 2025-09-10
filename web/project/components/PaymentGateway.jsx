import React, { useState, useEffect, useRef } from 'react';

// Helper function to format timestamp
const formatTimestamp = (timestamp) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

// Main App component
const App = () => {
  const [isPaymentComplete, setIsPaymentComplete] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [paymentStatus, setPaymentStatus] = useState(null);
  
  // Ref for the chat messages container to enable auto-scrolling
  const messagesEndRef = useRef(null);

  // Hardcoded student ID for this demo
  const studentId = 'student-123';

  // Use a useEffect hook to handle Supabase initialization and user authentication
  useEffect(() => {
    // This script tag loads the Supabase library from a CDN.
    const script = document.createElement('script');
    script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.44.2/dist/umd/supabase.min.js";
    script.async = true;
    script.onload = () => {
      const setupSupabase = async () => {
        try {
          // Using Supabase project URL and public key from environment variables
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
          const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

          // Access the createClient method from the globally available supabase object
          if (window.supabase) {
            const client = window.supabase.createClient(supabaseUrl, supabaseAnonKey);
            setSupabaseClient(client);

            // Supabase authentication logic to simulate a user session
            const { data: { user } } = await client.auth.signInAnonymously();
            if (user) {
              setUserId(user.id);
            } else {
              console.error("Supabase anonymous sign-in failed.");
            }
          }
        } catch (error) {
          console.error("Supabase initialization failed:", error);
        } finally {
          setLoading(false);
        }
      };
      setupSupabase();
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Use a separate useEffect to handle real-time chat messages and auto-scroll
  useEffect(() => {
    if (!supabaseClient || !userId) return;

    // Fetch initial messages from the "Chat" table
    const fetchMessages = async () => {
      const { data, error } = await supabaseClient
        .from('Chat')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error("Failed to fetch messages:", error);
      } else {
        setChatMessages(data);
      }
    };

    fetchMessages();

    const chatChannel = supabaseClient.channel('chat_messages');
    
    // Set up the real-time listener for new messages on the "Chat" table
    chatChannel.on(
      'postgres_changes', 
      { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'Chat' 
      }, 
      (payload) => {
        setChatMessages((prevMessages) => [...prevMessages, payload.new]);
      }
    ).subscribe();

    return () => {
      supabaseClient.removeChannel(chatChannel);
    };
  }, [supabaseClient, userId, studentId]);
  
  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Simulates the payment process
  const handlePayment = async (event) => {
    event.preventDefault();
    setPaymentStatus('Processing payment...');
    try {
      // Simulate a successful payment API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsPaymentComplete(true);
      setPaymentStatus('Payment successful! Redirecting to chat...');
    } catch (error) {
      setPaymentStatus('Payment failed. Please try again.');
      console.error("Payment error:", error);
    }
  };

  // Handles sending a new message to Supabase
  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !supabaseClient || !userId) return;

    try {
      const { error } = await supabaseClient
        .from('Chat')
        .insert({
          sender_id: userId,
          receiver_id: studentId,
          message: newMessage,
          created_at: new Date().toISOString()
        });

      if (error) {
        throw error;
      }
      setNewMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4 animate-pulse">
        <div className="w-16 h-16 rounded-full bg-indigo-500 mb-4 animate-bounce"></div>
        <div className="w-64 h-8 bg-gray-200 rounded-lg mb-2"></div>
        <div className="w-48 h-6 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  // Display the user ID for debugging and collaboration purposes
  const truncatedUserId = userId ? userId.substring(0, 12) : 'N/A';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 font-sans p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center">
        <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-zap"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            <h1 className="text-3xl font-bold text-gray-800">OpportuKnity</h1>
        </div>
        <p className="text-sm text-gray-500 mb-4">User ID: {truncatedUserId}</p>
        
        {isPaymentComplete ? (
          // Conditional rendering for the chat interface
          <div className="w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-700">Chat with Student</h2>
            </div>
            
            <div className="bg-gray-100 rounded-2xl p-4 h-96 overflow-y-auto mb-4 border border-gray-200 shadow-inner">
              {chatMessages.length > 0 ? (
                chatMessages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.sender_id === userId ? 'justify-end' : 'justify-start'} mb-3`}>
                    <div className={`py-2 px-4 rounded-3xl max-w-[80%] break-words ${msg.sender_id === userId ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-800 shadow-md'}`}>
                      <p className="font-medium text-xs mb-1 opacity-80">{msg.sender_id === userId ? 'You' : 'Student'}</p>
                      <p className="text-sm">{msg.message}</p>
                      <p className="text-xs text-right mt-1 opacity-60">{formatTimestamp(msg.created_at)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <p>Start a conversation...</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newMessage} 
                onChange={(e) => setNewMessage(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 p-3 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
              />
              <button 
                onClick={handleSendMessage}
                className="bg-indigo-600 text-white p-3 rounded-2xl font-semibold hover:bg-indigo-700 transition-colors shadow-md"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-send"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </div>
          </div>
        ) : (
          // Conditional rendering for the payment form
          <div className="w-full">
            <h2 className="text-2xl font-semibold text-gray-700 mb-6 text-center">Payment Gateway</h2>
            <form onSubmit={handlePayment} className="flex flex-col gap-4">
              <input type="text" placeholder="Card Number" className="p-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm" />
              <div className="flex gap-4">
                <input type="text" placeholder="MM/YY" className="p-4 rounded-xl border border-gray-300 w-1/2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm" />
                <input type="text" placeholder="CVC" className="p-4 rounded-xl border border-gray-300 w-1/2 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm" />
              </div>
              <input type="text" placeholder="Amount ($)" defaultValue="500.00" readOnly className="p-4 rounded-xl border border-gray-300 bg-gray-100 text-gray-600" />
              {paymentStatus && <p className="text-sm text-center font-medium mt-4 text-gray-600">{paymentStatus}</p>}
              <button type="submit" className="w-full p-4 mt-6 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg transform hover:-translate-y-1">
                Pay & Connect
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;

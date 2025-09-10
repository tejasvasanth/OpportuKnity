'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  MapPin, 
  GraduationCap, 
  DollarSign, 
  Heart, 
  X, 
  Play,
  Filter,
  Users,
  BookOpen,
  LogIn,
  ChevronLeft,
  ChevronRight,
  Target,
  TrendingUp
} from 'lucide-react';
import { mockStudents, calculateFundingProgress, getStudents, Student, createDefaultMessage, createSwipe, createChatMessage, updateStudentFunding } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import UserLogin from '@/components/UserLogin';
import UserRegistration from '@/components/UserRegistration';

const BrowseStudents = () => {
  const { isAuthenticated, userType, user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minPerformance: '',
    minAttendance: '',
    maxAmount: '',
    remedialProgram: undefined as boolean | undefined
  });

  const currentStudent = students[currentIndex] || mockStudents[0];

  // Load students from database
  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      try {
        const result = await getStudents();
        if (result.success && result.students.length > 0) {
          setStudents(result.students);
        } else {
          // Fallback to mock data if no real data available
          setStudents(mockStudents);
        }
      } catch (error) {
        console.error('Error loading students:', error);
        setStudents(mockStudents);
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  // Apply filters when they change (only for authenticated sponsors)
  useEffect(() => {
    if (!isAuthenticated || userType !== 'sponsor') return;

    const applyFilters = async () => {
      setLoading(true);
      try {
        const filterParams = {
        minPerformance: filters.minPerformance ? parseInt(filters.minPerformance) : undefined,
        minAttendance: filters.minAttendance ? parseInt(filters.minAttendance) : undefined,
        maxAmount: filters.maxAmount ? parseInt(filters.maxAmount) : undefined,
        remedialProgram: filters.remedialProgram
      };

        const result = await getStudents(filterParams);
        if (result.success) {
          setStudents(result.students.length > 0 ? result.students : mockStudents);
          setCurrentIndex(0); // Reset to first student
        }
      } catch (error) {
        console.error('Error applying filters:', error);
      } finally {
        setLoading(false);
      }
    };

    applyFilters();
  }, [filters, isAuthenticated, userType]);

  const [showPayment, setShowPayment] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');

  const handleSwipe = async (direction: 'left' | 'right') => {
    const currentStudent = students[currentIndex];
    
    if (direction === 'right' && user?.id) {
      try {
        // Create swipe record in database
        const swipeResult = await createSwipe(user.id, currentStudent.id, 'like');
        if (swipeResult.success) {
          console.log(`Swipe recorded for ${currentStudent.name}`);
          // Show payment gateway for liked student
          setSelectedStudent(currentStudent);
          setShowPayment(true);
          return; // Don't move to next student yet
        } else {
          console.error('Failed to create swipe:', swipeResult.error);
        }
      } catch (error) {
        console.error('Error creating swipe:', error);
      }
    } else if (direction === 'left' && user?.id) {
      try {
        // Create swipe record for pass
        await createSwipe(user.id, currentStudent.id, 'pass');
      } catch (error) {
        console.error('Error creating pass swipe:', error);
      }
    }
    
    setCurrentIndex((prev) => (prev + 1) % students.length);
  };

  const handlePaymentComplete = async () => {
    if (!paymentAmount || !selectedStudent || !user?.id) return;
    
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }
    
    try {
      // Update student funding in database
      const fundingResult = await updateStudentFunding(selectedStudent.id, amount);
      
      if (!fundingResult.success) {
        throw new Error(fundingResult.error || 'Failed to update student funding');
      }
      
      // Update the students array with new funding data from database
      const updatedStudent = {
        ...selectedStudent,
        amount_received: (selectedStudent.amount_received || 0) + amount
      };
      
      setStudents(prev => prev.map(student => 
        student.id === selectedStudent.id ? updatedStudent : student
      ));
      
      // Create chat message with funding information
      const chatId = `chat-${user.id}-${selectedStudent.id}`;
      await createChatMessage({
        chat_id: chatId,
        sender_id: user.id,
        receiver_id: selectedStudent.id,
        message: `Thank you for your sponsorship! I have received ₹${amount.toLocaleString()} towards my education.`,
        amount_funded: amount
      });
      
      alert(`Payment of ₹${amount.toLocaleString()} successful! You can now chat with ${selectedStudent.name}.`);
      
    } catch (error) {
      console.error('Payment processing error:', error);
      alert('Payment failed. Please try again.');
    }
    
    setShowPayment(false);
    setSelectedStudent(null);
    setPaymentAmount('');
    // Don't automatically move to next student - allow multiple sponsorships
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setSelectedStudent(null);
    setPaymentAmount('');
    // Don't automatically move to next student - stay on current student
  };

  const handleSponsorClick = async () => {
    if (!paymentAmount) {
      alert('Please enter a sponsorship amount first');
      return;
    }
    
    const currentStudent = students[currentIndex];
    if (!user?.id) return;
    
    try {
      // Set the selected student for payment processing
      setSelectedStudent(currentStudent);
      
      // First create the swipe record to enable chat
      const swipeResult = await createSwipe(user.id, currentStudent.id, 'like');
      if (!swipeResult.success) {
        console.error('Failed to create swipe:', swipeResult.error);
        alert('Failed to create connection with student. Please try again.');
        return;
      }
      
      // Then process the payment
      await handlePaymentComplete();
    } catch (error) {
      console.error('Error in sponsor flow:', error);
      alert('Failed to process sponsorship. Please try again.');
    }
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    const swipeThreshold = 100;
    
    if (info.offset.x > swipeThreshold) {
      handleSwipe('right');
    } else if (info.offset.x < -swipeThreshold) {
      handleSwipe('left');
    }
  };

  return (
    <section id="browse-students" className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Browse Student Profiles
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Discover talented students and their educational journeys. Swipe right to sponsor, left to continue browsing.
          </p>

          {/* Authentication Notice & Filter Bar */}
          {!isAuthenticated || userType !== 'sponsor' ? (
            <div className="mb-8 text-center">
              
            </div>
          ) : (
            <div className="mb-8">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-600">Filters:</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </Button>
              </div>

              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white rounded-lg border p-4 max-w-md mx-auto"
                >
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                       <Label htmlFor="minPerformance" className="text-sm font-medium text-gray-700">
                         Minimum Academic Performance (%)
                       </Label>
                       <Input
                         id="minPerformance"
                         type="number"
                         min="0"
                         max="100"
                         placeholder="e.g., 75"
                         value={filters.minPerformance}
                         onChange={(e) => setFilters(prev => ({ ...prev, minPerformance: e.target.value }))}
                         className="mt-1"
                       />
                     </div>
                     <div>
                       <Label htmlFor="minAttendance" className="text-sm font-medium text-gray-700">
                         Minimum Attendance (%)
                       </Label>
                       <Input
                         id="minAttendance"
                         type="number"
                         min="0"
                         max="100"
                         placeholder="e.g., 80"
                         value={filters.minAttendance}
                         onChange={(e) => setFilters(prev => ({ ...prev, minAttendance: e.target.value }))}
                         className="mt-1"
                       />
                     </div>
                    <div>
                      <Label htmlFor="maxAmount" className="text-sm font-medium text-gray-700">
                        Maximum Funding Amount (₹)
                      </Label>
                      <Input
                        id="maxAmount"
                        type="number"
                        min="0"
                        placeholder="e.g., 50000"
                        value={filters.maxAmount}
                        onChange={(e) => setFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">
                        Remedial Program Participation
                      </Label>
                      <div className="flex gap-2">
                        <Button
                          variant={filters.remedialProgram === true ? "default" : "outline"}
                          size="sm"
                          onClick={() => setFilters(prev => ({ ...prev, remedialProgram: true }))}
                        >
                          Yes
                        </Button>
                        <Button
                          variant={filters.remedialProgram === false ? "default" : "outline"}
                          size="sm"
                          onClick={() => setFilters(prev => ({ ...prev, remedialProgram: false }))}
                        >
                          No
                        </Button>
                        <Button
                          variant={filters.remedialProgram === undefined ? "default" : "outline"}
                          size="sm"
                          onClick={() => setFilters(prev => ({ ...prev, remedialProgram: undefined }))}
                        >
                          All
                        </Button>
                      </div>
                    </div>
                    <Button
                       onClick={() => {
                         setFilters({ minPerformance: '', minAttendance: '', maxAmount: '', remedialProgram: undefined });
                       }}
                       variant="outline"
                       size="sm"
                       className="mt-2"
                     >
                       Clear Filters
                     </Button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>

        <div className="max-w-md mx-auto">
          {/* Student Card Stack */}
          <div className="relative h-[600px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStudent.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.7}
                onDragEnd={handleDragEnd}
                initial={{ opacity: 0, scale: 0.9, rotateY: -90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.9, rotateY: 90 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.02 }}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
              >
                <Card className="h-full shadow-2xl border-0 overflow-hidden">
                  <CardContent className="p-0 h-full flex flex-col">
                    {/* Student Header */}
                    <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 p-6">
                      {/* Progress Badge */}
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-green-600 text-white">
                          {calculateFundingProgress(currentStudent.amount_received || 0, currentStudent.amount_required || 0).toFixed(1)}% Funded
                        </Badge>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {currentStudent.name}
                      </h3>
                      <p className="text-gray-600">
                        {currentStudent.career_goal || 'Aspiring Student'}
                      </p>
                    </div>

                    {/* Student Info - Raw Data Display */}
                    <div className="p-6 flex-1 flex flex-col overflow-y-auto">
                      <div className="mb-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-3">
                          {currentStudent.name}
                        </h3>
                        
                        {/* Raw Student Data Fields */}
                        <div className="space-y-2 text-xs">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-gray-50 p-2 rounded">
                              <span className="font-semibold text-gray-700">ID:</span>
                              <div className="text-gray-600 break-all">{currentStudent.id}</div>
                            </div>
                            <div className="bg-gray-50 p-2 rounded">
                              <span className="font-semibold text-gray-700">Gender:</span>
                              <div className="text-gray-600">{currentStudent.gender || 'N/A'}</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-blue-50 p-2 rounded">
                              <span className="font-semibold text-blue-700">Attendance %:</span>
                              <div className="text-blue-600 font-medium">{currentStudent.attendance_pct || 'N/A'}%</div>
                            </div>
                            <div className="bg-green-50 p-2 rounded">
                              <span className="font-semibold text-green-700">Marks %:</span>
                              <div className="text-green-600 font-medium">{currentStudent.marks_pct || 'N/A'}%</div>
                            </div>
                          </div>
                          
                          <div className="bg-purple-50 p-2 rounded">
                            <span className="font-semibold text-purple-700">Remedial Participation:</span>
                            <div className="text-purple-600">{currentStudent.remedial_participation ? 'Yes' : 'No'}</div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-orange-50 p-2 rounded">
                              <span className="font-semibold text-orange-700">Monthly Credits:</span>
                              <div className="text-orange-600">{currentStudent.monthly_credits || 'N/A'}</div>
                            </div>
                            <div className="bg-red-50 p-2 rounded">
                              <span className="font-semibold text-red-700">Redeemed This Month:</span>
                              <div className="text-red-600">{currentStudent.redeemed_this_month || 'N/A'}</div>
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 p-2 rounded">
                            <span className="font-semibold text-gray-700">Parent ID:</span>
                            <div className="text-gray-600 break-all">{currentStudent.parent_id || 'N/A'}</div>
                          </div>
                          
                          <div className="bg-indigo-50 p-2 rounded">
                            <span className="font-semibold text-indigo-700">Career Goal:</span>
                            <div className="text-indigo-600">{currentStudent.career_goal || 'N/A'}</div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-yellow-50 p-2 rounded">
                              <span className="font-semibold text-yellow-700">Amount:</span>
                              <div className="text-yellow-600">₹{currentStudent.amount?.toLocaleString() || 'N/A'}</div>
                            </div>
                            <div className="bg-green-50 p-2 rounded">
                              <span className="font-semibold text-green-700">Required:</span>
                              <div className="text-green-600">₹{currentStudent.amount_required?.toLocaleString() || 'N/A'}</div>
                            </div>
                            <div className="bg-blue-50 p-2 rounded">
                              <span className="font-semibold text-blue-700">Received:</span>
                              <div className="text-blue-600">₹{currentStudent.amount_received?.toLocaleString() || 'N/A'}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Funding Progress */}
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-2">
                          Funding Progress: {calculateFundingProgress(currentStudent.amount_received || 0, currentStudent.amount_required || 0).toFixed(1)}%
                        </div>
                        <Progress 
                          value={calculateFundingProgress(currentStudent.amount_received || 0, currentStudent.amount_required || 0)} 
                          className="h-2"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-4">
                        {/* Pass Button */}
                        <Button
                          variant="outline"
                          size="lg"
                          className="w-full group"
                          onClick={() => handleSwipe('left')}
                        >
                          <X className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                          Pass
                        </Button>
                        
                        {/* Sponsor Section with Integrated Payment */}
                        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border-2 border-green-200">
                          <h4 className="text-lg font-semibold text-gray-900 mb-3">
                            Sponsor {currentStudent.name}
                          </h4>
                          
                          {/* Payment Details */}
                          <div className="space-y-2 mb-4">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Amount Required:</span>
                              <span className="font-semibold text-green-600">
                                ₹{currentStudent.amount_required?.toLocaleString() || 'N/A'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Amount Received:</span>
                              <span className="font-semibold text-blue-600">
                                ₹{currentStudent.amount_received?.toLocaleString() || '0'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Remaining:</span>
                              <span className="font-semibold text-red-600">
                                ₹{((currentStudent.amount_required || 0) - (currentStudent.amount_received || 0)).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          
                          {/* Payment Amount Input */}
                          <div className="space-y-2 mb-4">
                            <Label htmlFor="payment-amount" className="text-sm font-medium">
                              Sponsorship Amount (₹)
                            </Label>
                            <Input
                              id="payment-amount"
                              type="number"
                              placeholder="Enter amount to sponsor"
                              min="100"
                              max={((currentStudent.amount_required || 0) - (currentStudent.amount_received || 0))}
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(e.target.value)}
                              className="w-full"
                            />
                          </div>
                          
                          {/* Sponsor & Pay Button */}
                          <Button
                            size="lg"
                            className="w-full bg-green-600 hover:bg-green-700 group"
                            onClick={handleSponsorClick}
                          >
                            <Heart className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                            <DollarSign className="w-4 h-4 mr-1" />
                            Sponsor & Pay Now
                          </Button>
                          
                          {/* Payment Methods */}
                          <div className="text-xs text-gray-500 text-center mt-2">
                            Secure payment via Razorpay • UPI • Cards • Net Banking
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-col items-center mt-6 space-y-4">
            {/* Previous/Next Buttons */}
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentIndex((prev) => (prev - 1 + students.length) % students.length)}
                className="flex items-center space-x-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </Button>
              
              <span className="text-sm text-gray-600">
                {currentIndex + 1} of {students.length}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % students.length)}
                className="flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Navigation Dots */}
            <div className="flex justify-center space-x-2">
              {students.map((_, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.2 }}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
        >
          {[            { icon: Users, label: 'Active Students', value: '100+' },            { icon: BookOpen, label: 'Fields of Study', value: '12' },            { icon: MapPin, label: 'Cities', value: '25+' },          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-lg p-6 shadow-lg">
              <stat.icon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default BrowseStudents;
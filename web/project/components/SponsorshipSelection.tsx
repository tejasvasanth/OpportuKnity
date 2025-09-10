'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Heart, 
  DollarSign, 
  User, 
  Mail, 
  MessageSquare, 
  CreditCard,
  CheckCircle,
  MapPin,
  GraduationCap,
  TrendingUp,
  Calendar,
  Target,
  Award
} from 'lucide-react';
import { Student, calculateFundingProgress, formatCareerAspiration, createChatMessage } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface SponsorshipSelectionProps {
  student: Student;
  onSponsorshipComplete?: (studentId: string, amount: number) => void;
}

const SponsorshipSelection = ({ student, onSponsorshipComplete }: SponsorshipSelectionProps) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1); // 1: Amount Selection, 2: Sponsor Details, 3: Confirmation
  const [sponsorshipAmount, setSponsorshipAmount] = useState('');
  const [sponsorDetails, setSponsorDetails] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const fundingProgress = calculateFundingProgress(student.amount_received || 0, student.amount_required || 0);
  const remainingAmount = (student.amount_required || 0) - (student.amount_received || 0);
  const careerAspirationText = formatCareerAspiration(student.name, student.career_goal || '');

  const suggestedAmounts = [
    Math.min(5000, remainingAmount),
    Math.min(10000, remainingAmount),
    Math.min(25000, remainingAmount),
    remainingAmount
  ].filter((amount, index, arr) => amount > 0 && arr.indexOf(amount) === index);

  const handleAmountSelect = (amount: number) => {
    setSponsorshipAmount(amount.toString());
  };

  const handleNextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSponsorshipSubmit = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate API call for sponsorship processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // TODO: Implement actual sponsorship processing with Stripe/payment gateway
      // TODO: Update student's amount_received in database
      // TODO: Send confirmation emails to sponsor and student
      
      // Create chat message when sponsorship is completed
      if (user) {
        const messageText = sponsorDetails.message.trim() || "Hello! I'm excited to support your education journey. How are you doing?";
        try {
          await createChatMessage({
            chat_id: `${user.id}-${student.id}`,
            sender_id: user.id,
            receiver_id: student.id,
            message: messageText,
            amount_funded: parseFloat(sponsorshipAmount)
          });
          console.log('Chat message created successfully');
        } catch (chatError) {
          console.error('Failed to create chat message:', chatError);
        }
      }
      
      setIsComplete(true);
      
      if (onSponsorshipComplete) {
        onSponsorshipComplete(student.id, parseInt(sponsorshipAmount));
      }
      
      setTimeout(() => {
        setIsOpen(false);
        setStep(1);
        setIsComplete(false);
        setSponsorshipAmount('');
        setSponsorDetails({ name: '', email: '', message: '' });
      }, 3000);
      
    } catch (error) {
      console.error('Sponsorship processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    if (isComplete) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8"
        >
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Sponsorship Successful!</h3>
          <p className="text-gray-600 mb-4">
            Thank you for sponsoring {student.name} with ₹{parseInt(sponsorshipAmount).toLocaleString()}!
          </p>
          <p className="text-sm text-gray-500">
            You will receive a confirmation email shortly with payment details and next steps.
          </p>
        </motion.div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Choose Sponsorship Amount</h3>
              <p className="text-gray-600">Select how much you'd like to contribute to {student.name}'s education</p>
            </div>

            {/* Student Summary */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400'}
                    alt={student.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{student.name}</h4>
                    <p className="text-sm text-gray-600">{student.career_goal}</p>
                    <p className="text-xs text-blue-700 italic mt-1">"{careerAspirationText}"</p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Funding Progress</span>
                    <span className="font-medium">{fundingProgress.toFixed(1)}%</span>
                  </div>
                  <Progress value={fundingProgress} className="h-2" />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>₹{(student.amount_received || 0).toLocaleString()} received</span>
                    <span>₹{remainingAmount.toLocaleString()} remaining</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Suggested Amounts */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-3 block">Suggested Amounts</Label>
              <div className="grid grid-cols-2 gap-3">
                {suggestedAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant={sponsorshipAmount === amount.toString() ? "default" : "outline"}
                    className="h-12 text-sm"
                    onClick={() => handleAmountSelect(amount)}
                  >
                    ₹{amount.toLocaleString()}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <Label htmlFor="custom-amount" className="text-sm font-medium text-gray-700 mb-2 block">
                Or enter custom amount
              </Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="custom-amount"
                  type="number"
                  placeholder="Enter amount"
                  value={sponsorshipAmount}
                  onChange={(e) => setSponsorshipAmount(e.target.value)}
                  className="pl-10"
                  min="1"
                  max={remainingAmount}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Maximum: ₹{remainingAmount.toLocaleString()}
              </p>
            </div>

            <Button 
              onClick={handleNextStep} 
              className="w-full" 
              disabled={!sponsorshipAmount || parseInt(sponsorshipAmount) <= 0 || parseInt(sponsorshipAmount) > remainingAmount}
            >
              Continue to Sponsor Details
            </Button>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sponsor Information</h3>
              <p className="text-gray-600">Please provide your details for the sponsorship</p>
            </div>

            {/* Sponsorship Summary */}
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Sponsoring</p>
                    <p className="font-bold text-gray-900">{student.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-bold text-green-600 text-lg">₹{parseInt(sponsorshipAmount).toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sponsor Details Form */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="sponsor-name" className="text-sm font-medium text-gray-700 mb-2 block">
                  Full Name *
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="sponsor-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={sponsorDetails.name}
                    onChange={(e) => setSponsorDetails({...sponsorDetails, name: e.target.value})}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="sponsor-email" className="text-sm font-medium text-gray-700 mb-2 block">
                  Email Address *
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="sponsor-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={sponsorDetails.email}
                    onChange={(e) => setSponsorDetails({...sponsorDetails, email: e.target.value})}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="sponsor-message" className="text-sm font-medium text-gray-700 mb-2 block">
                  Message to Student (Optional)
                </Label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Textarea
                    id="sponsor-message"
                    placeholder="Write a motivational message to the student..."
                    value={sponsorDetails.message}
                    onChange={(e) => setSponsorDetails({...sponsorDetails, message: e.target.value})}
                    className="pl-10 min-h-[80px]"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={handlePreviousStep} className="flex-1">
                Back
              </Button>
              <Button 
                onClick={handleNextStep} 
                className="flex-1" 
                disabled={!sponsorDetails.name || !sponsorDetails.email}
              >
                Review & Confirm
              </Button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Sponsorship</h3>
              <p className="text-gray-600">Please review your sponsorship details before proceeding</p>
            </div>

            {/* Final Summary */}
            <Card className="border-2 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Heart className="w-5 h-5 text-red-500 mr-2" />
                  Sponsorship Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400'}
                    alt={student.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-bold text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-600">{student.career_goal}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Sponsor Name</p>
                    <p className="font-medium">{sponsorDetails.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Sponsorship Amount</p>
                    <p className="font-bold text-green-600">₹{parseInt(sponsorshipAmount).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Email</p>
                    <p className="font-medium">{sponsorDetails.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Impact</p>
                    <p className="font-medium">{((parseInt(sponsorshipAmount) / (student.amount_required || 1)) * 100).toFixed(1)}% of goal</p>
                  </div>
                </div>

                {sponsorDetails.message && (
                  <div>
                    <p className="text-gray-600 text-sm mb-1">Your Message</p>
                    <p className="text-sm bg-gray-50 p-3 rounded italic">"{sponsorDetails.message}"</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This is a demo implementation. In production, this would integrate with a secure payment processor like Stripe.
              </p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={handlePreviousStep} className="flex-1" disabled={isProcessing}>
                Back
              </Button>
              <Button 
                onClick={handleSponsorshipSubmit} 
                className="flex-1 bg-green-600 hover:bg-green-700" 
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Confirm Sponsorship
                  </>
                )}
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-green-600 hover:bg-green-700 group">
          <Heart className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
          Sponsor
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Heart className="w-5 h-5 text-red-500 mr-2" />
            Sponsor {student.name}
          </DialogTitle>
        </DialogHeader>
        
        {/* Progress Indicator */}
        {!isComplete && (
          <div className="flex items-center justify-center space-x-2 mb-4">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNumber ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div className={`w-8 h-1 ${
                    step > stepNumber ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        )}
        
        {renderStepContent()}
      </DialogContent>
    </Dialog>
  );
};

export default SponsorshipSelection;
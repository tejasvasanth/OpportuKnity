'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  TrendingUp,
  Calendar,
  Target,
  Award
} from 'lucide-react';
import { getStudents, calculateFundingProgress, formatCareerAspiration, Student, mockStudents } from '@/lib/supabase';
import SponsorshipSelection from '@/components/SponsorshipSelection';

const StudentDataDisplay = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: 'all',
    performance: 'all',
    funding: 'all',
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const response = await getStudents(filters);
        if (response.success && response.students) {
          setStudents(response.students);
        } else {
          setStudents(mockStudents);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
        // Fallback to mock data if database fails
        setStudents(mockStudents);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [filters]);



  const currentStudent = students[currentIndex] || mockStudents[0];
  const fundingProgress = calculateFundingProgress(currentStudent.amount_received || 0, currentStudent.amount_required || 0);
  const careerAspirationText = formatCareerAspiration(currentStudent.name, currentStudent.career_goal || '');

  const handleSwipe = (direction: 'left' | 'right') => {
    if (direction === 'right') {
      console.log(`Interested in sponsoring ${currentStudent.name}`);
      // TODO: Implement sponsorship selection logic
    }
    
    setCurrentIndex((prev) => (prev + 1) % students.length);
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    const swipeThreshold = 100;
    
    if (info.offset.x > swipeThreshold) {
      handleSwipe('right');
    } else if (info.offset.x < -swipeThreshold) {
      handleSwipe('left');
    }
  };

  if (loading) {
    return (
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading student profiles...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="student-data-display" className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Student Sponsorship Profiles
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Discover talented students with detailed academic and financial information. Make informed sponsorship decisions.
          </p>

          {/* Filter Bar */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-600">Filters:</span>
            </div>
            <Badge variant="outline" className="cursor-pointer hover:bg-blue-100">
              Location: All
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover:bg-blue-100">
              Performance: All
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover:bg-blue-100">
              Funding: All
            </Badge>
          </div>
        </motion.div>

        <div className="max-w-lg mx-auto">
          {/* Student Card Stack */}
          <div className="relative h-[700px]">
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
                    {/* Profile Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400'}
                        alt={currentStudent.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      
                      {/* Funding Progress Badge */}
                      <div className="absolute top-4 left-4">
                        <Badge className={`${fundingProgress >= 75 ? 'bg-green-600' : fundingProgress >= 50 ? 'bg-yellow-600' : 'bg-red-600'} text-white`}>
                          {fundingProgress.toFixed(1)}% Funded
                        </Badge>
                      </div>

                      {/* Remedial Program Badge */}
                      {currentStudent.remedial_participation && (
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-orange-600 text-white">
                            Remedial Program
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Student Info */}
                    <div className="p-6 flex-1 flex flex-col overflow-y-auto">
                      <div className="mb-4">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                          {currentStudent.name}
                        </h3>
                        
                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            {currentStudent.location}
                          </div>
                          <div className="flex items-center">
                            <GraduationCap className="w-4 h-4 mr-2" />
                            {currentStudent.career_goal}
                          </div>
                        </div>

                        {/* Academic Performance */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <TrendingUp className="w-4 h-4 mr-2 text-blue-600" />
                              <span className="text-sm font-medium">Academic Performance</span>
                            </div>
                            <span className="text-sm font-bold text-blue-600">{currentStudent.marks_pct || 0}%</span>
                </div>
                <Progress value={currentStudent.marks_pct || 0} className="h-2" />
                        </div>

                        {/* Attendance Record */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-2 text-green-600" />
                              <span className="text-sm font-medium">Attendance Record</span>
                            </div>
                            <span className="text-sm font-bold text-green-600">{currentStudent.attendance_pct || 0}%</span>
                </div>
                <Progress value={currentStudent.attendance_pct || 0} className="h-2" />
                        </div>

                        {/* Funding Progress */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <Target className="w-4 h-4 mr-2 text-purple-600" />
                              <span className="text-sm font-medium">Funding Progress</span>
                            </div>
                            <span className="text-sm font-bold text-purple-600">{fundingProgress.toFixed(1)}%</span>
                          </div>
                          <Progress value={fundingProgress} className="h-3" />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>₹{(currentStudent.amount_received || 0).toLocaleString()} received</span>
                <span>₹{(currentStudent.amount_required || 0).toLocaleString()} needed</span>
                          </div>
                        </div>

                        {/* Career Aspirations */}
                        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center mb-2">
                            <Award className="w-4 h-4 mr-2 text-blue-600" />
                            <span className="text-sm font-medium text-blue-800">Career Aspiration</span>
                          </div>
                          <p className="text-sm text-blue-700 font-medium italic">
                            "{careerAspirationText}"
                          </p>
                        </div>
                      </div>

                      <p className="text-gray-600 mb-4 flex-1">
                        Passionate student working towards their career goals.
                      </p>



                      {/* Financial Summary */}
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700 mb-2">Financial Summary</div>
                        <div className="space-y-1 text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span>Required Amount:</span>
                            <span className="font-medium">₹{(currentStudent.amount_required || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Amount Received:</span>
                            <span className="font-medium text-green-600">₹{(currentStudent.amount_received || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between border-t pt-1">
                            <span>Remaining Need:</span>
                            <span className="font-medium text-red-600">₹{((currentStudent.amount_required || 0) - (currentStudent.amount_received || 0)).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4">
                        <Button
                          variant="outline"
                          size="lg"
                          className="flex-1 group"
                          onClick={() => handleSwipe('left')}
                        >
                          <X className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                          Pass
                        </Button>
                        <SponsorshipSelection student={currentStudent}>
                          <Button
                            size="lg"
                            className="flex-1 bg-green-600 hover:bg-green-700 group"
                          >
                            <Heart className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                            Sponsor
                          </Button>
                        </SponsorshipSelection>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Dots */}
          <div className="flex justify-center mt-6 space-x-2">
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

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
        >
          {[
            { icon: Users, label: 'Active Students', value: students.length.toString() },
            { icon: BookOpen, label: 'Fields of Study', value: '12' },
            { icon: MapPin, label: 'Cities', value: '25+' },
            { icon: Heart, label: 'Success Stories', value: '89' },
          ].map((stat) => (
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

export default StudentDataDisplay;
'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Award, 
  Star,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

// Type assertions to fix React 18 compatibility with recharts
const ResponsiveContainerFixed = ResponsiveContainer as any;
const LineChartFixed = LineChart as any;
const BarChartFixed = BarChart as any;
const PieChartFixed = PieChart as any;
const CartesianGridFixed = CartesianGrid as any;
const XAxisFixed = XAxis as any;
const YAxisFixed = YAxis as any;
const TooltipFixed = Tooltip as any;
const LineFixed = Line as any;
const BarFixed = Bar as any;
const PieFixed = Pie as any;
const CellFixed = Cell as any;
import { useState } from 'react';

const Impact = () => {
  const [currentStory, setCurrentStory] = useState(0);

  // Mock data for charts
  const monthlyData = [
    { month: 'Jan', students: 12, funding: 180000 },
    { month: 'Feb', students: 18, funding: 270000 },
    { month: 'Mar', students: 25, funding: 375000 },
    { month: 'Apr', students: 32, funding: 480000 },
    { month: 'May', students: 28, funding: 420000 },
    { month: 'Jun', students: 35, funding: 525000 },
  ];

  const fieldData = [
    { name: 'Computer Science', value: 35, color: '#3B82F6' },
    { name: 'Engineering', value: 25, color: '#8B5CF6' },
    { name: 'Design', value: 20, color: '#10B981' },
    { name: 'Business', value: 15, color: '#F59E0B' },
    { name: 'Others', value: 5, color: '#EF4444' },
  ];

  const successStories = [
    {
      name: 'Sarah Johnson',
      location: 'Pune, Maharashtra',
      field: 'Web Development',
      achievement: 'Completed Full-Stack Bootcamp',
      impact: 'Now working as a Junior Developer at a tech startup',
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=300',
      funding: 25000,
      sponsor: 'Tech Corp Foundation',
    },
    {
      name: 'Michael Chen',
      location: 'Delhi, India',
      field: 'Mechanical Engineering',
      achievement: 'Built Solar Water Purifier',
      impact: 'Patent filed, helping 500+ rural families access clean water',
      image: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=300',
      funding: 35000,
      sponsor: 'Green Energy Solutions',
    },
    {
      name: 'Emma Rodriguez',
      location: 'Ahmedabad, Gujarat',
      field: 'Digital Marketing',
      achievement: 'Google Ads & Analytics Certified',
      impact: 'Started own digital agency, employing 8 people',
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300',
      funding: 15000,
      sponsor: 'Marketing Masters Inc',
    },
  ];

  const stats = [
    {
      icon: Users,
      label: 'Students Supported',
      value: '250+',
      change: '+23%',
      color: 'text-blue-600',
    },
    {
      icon: DollarSign,
      label: 'Total Funding',
      value: '₹45L+',
      change: '+18%',
      color: 'text-green-600',
    },
    {
      icon: Award,
      label: 'Success Rate',
      value: '94%',
      change: '+5%',
      color: 'text-purple-600',
    },
    {
      icon: TrendingUp,
      label: 'Active Sponsors',
      value: '75+',
      change: '+12%',
      color: 'text-orange-600',
    },
  ];

  const currentSuccess = successStories[currentStory];

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % successStories.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + successStories.length) % successStories.length);
  };

  return (
    <section id="impact" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Measuring Real Impact
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Track the tangible difference your sponsorship makes in students' lives 
            through comprehensive analytics and success stories.
          </p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
        >
          {stats.map((stat, index) => (
            <Card key={stat.label} className="border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">
                  <div className="bg-gray-100 p-3 rounded-full">
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {stat.label}
                </div>
                <Badge variant="outline" className="text-green-600 border-green-200">
                  {stat.change}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {/* Monthly Growth Chart */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="border-0 shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                  Monthly Growth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainerFixed width="100%" height={300}>
                  <LineChartFixed data={monthlyData}>
                    <CartesianGridFixed strokeDasharray="3 3" />
                    <XAxisFixed dataKey="month" />
                    <YAxisFixed />
                    <TooltipFixed 
                      formatter={(value: any, name: any) => [
                        name === 'students' ? value : `₹${value.toLocaleString()}`,
                        name === 'students' ? 'Students' : 'Funding'
                      ]}
                    />
                    <LineFixed 
                      type="monotone" 
                      dataKey="students" 
                      stroke="#3B82F6" 
                      strokeWidth={3}
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChartFixed>
                </ResponsiveContainerFixed>
              </CardContent>
            </Card>
          </motion.div>

          {/* Field Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card className="border-0 shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2 text-purple-600" />
                  Fields of Study
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainerFixed width="100%" height={300}>
                  <PieChartFixed>
                    <PieFixed
                      data={fieldData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {fieldData.map((entry, index) => (
                        <CellFixed key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </PieFixed>
                    <TooltipFixed />
                  </PieChartFixed>
                </ResponsiveContainerFixed>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Success Stories Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center">
                <Star className="w-6 h-6 mr-2 text-yellow-500" />
                Success Stories
              </CardTitle>
              <p className="text-gray-600 mt-2">
                Real impact stories from our sponsored students
              </p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="relative">
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={prevStory}
                    className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  
                  <div className="flex-1 mx-8">
                    <motion.div
                      key={currentStory}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="bg-white rounded-xl p-6 shadow-lg"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 mb-2">
                            {currentSuccess.name}
                          </h4>
                          <div className="text-sm text-gray-600 mb-2">
                            {currentSuccess.location} • {currentSuccess.field}
                          </div>
                          <Badge className="mb-4 bg-green-100 text-green-800">
                            {currentSuccess.achievement}
                          </Badge>
                          <p className="text-gray-700 mb-4">
                            {currentSuccess.impact}
                          </p>
                          <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-600">
                            <div>
                              <strong>Funding Received:</strong> ₹{currentSuccess.funding.toLocaleString()}
                            </div>
                            <div>
                              <strong>Sponsored by:</strong> {currentSuccess.sponsor}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  <button
                    onClick={nextStory}
                    className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>

                {/* Dots Indicator */}
                <div className="flex justify-center space-x-2">
                  {successStories.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStory(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentStory ? 'bg-blue-600' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default Impact;
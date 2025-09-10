'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { User, Search, CreditCard, TrendingUp } from 'lucide-react';

const About = () => {
  const steps = [
    {
      icon: Search,
      title: 'Discover',
      description: 'Browse student profiles with intro videos and funding goals',
      details: 'Students create compelling profiles showcasing their educational journey, goals, and funding needs.',
    },
    {
      icon: CreditCard,
      title: 'Sponsor',
      description: 'Choose students to support and make secure payments',
      details: 'Select students that resonate with you and fund their education through our secure payment system.',
    },
    {
      icon: TrendingUp,
      title: 'Track Impact',
      description: 'See real progress updates and milestone achievements',
      details: 'Follow your sponsored students\' journey with transparent progress updates and milestone tracking.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
          className="text-center mb-16"
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6"
          >
            How Sponsor Connect Works
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-xl text-gray-600 max-w-2xl mx-auto"
          >
            A simple 3-step process that creates meaningful connections between 
            students seeking educational opportunities and sponsors ready to make an impact.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
          className="grid md:grid-cols-3 gap-8 relative"
        >
          {/* Connection Lines */}
          <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200 -translate-y-1/2 z-0" />
          
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              variants={itemVariants}
              whileHover={{ y: -10 }}
              className="relative z-10"
            >
              <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-8 text-center">
                  {/* Icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-6 text-white"
                  >
                    <step.icon className="w-8 h-8" />
                  </motion.div>

                  {/* Step Number */}
                  <div className="text-sm font-semibold text-blue-600 mb-2">
                    STEP {index + 1}
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-600 mb-4">
                    {step.description}
                  </p>

                  {/* Details */}
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {step.details}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
          className="mt-16 text-center"
        >
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-2xl p-8 shadow-lg max-w-4xl mx-auto"
          >
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="text-left">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Transparent Impact Tracking
                </h3>
                <p className="text-gray-600 mb-6">
                  Every sponsorship includes milestone tracking so you can see exactly 
                  how your contribution is making a difference in a student's educational journey.
                </p>
                <div className="space-y-2">
                  {['✓ Course completion updates', '✓ Equipment purchase confirmations', '✓ Progress photos and videos', '✓ Direct thank-you messages'].map((feature) => (
                    <div key={feature} className="text-sm text-gray-600">{feature}</div>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-40 h-40 bg-gradient-to-r from-blue-400 via-purple-400 to-green-400 rounded-full opacity-20"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
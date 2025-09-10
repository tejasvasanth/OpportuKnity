'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Filter, 
  Video, 
  Shield, 
  BarChart3, 
  Database, 
  Smartphone, 
  CreditCard, 
  Target 
} from 'lucide-react';

const HowItWorks = () => {
  const features = [
    {
      icon: Filter,
      title: 'Profiles & Filters',
      description: 'Sponsors filter students by age, location, field of study, and funding needs',
      tech: 'Database of 100+ students stored in Supabase with real-time filtering',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Video,
      title: 'Video Stories',
      description: 'Students upload compelling intro videos sharing their educational goals',
      tech: 'Video processing via Mux for smooth streaming and optimal delivery',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Shield,
      title: 'Secure Sponsorships',
      description: 'Safe and transparent payment processing for all transactions',
      tech: 'Stripe handles payments with webhooks updating sponsorship status',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: BarChart3,
      title: 'Milestones & Impact',
      description: 'Track student progress with milestone updates and achievements',
      tech: 'Real-time tracking in Supabase with comprehensive dashboards',
      color: 'from-orange-500 to-yellow-500',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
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
    <section id="how-it-works" className="py-20 bg-white">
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
            Technology & Transparency
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Built with modern technology stack to ensure security, transparency, 
            and seamless user experience for both students and sponsors.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              whileHover={{ y: -10 }}
              className="h-full"
            >
              <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl mb-4 text-white`}
                  >
                    <feature.icon className="w-6 h-6" />
                  </motion.div>
                  <CardTitle className="text-xl font-bold text-gray-900">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    {feature.description}
                  </p>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-500 font-medium">
                      {feature.tech}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Tech Stack Showcase */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
          className="mt-20"
        >
          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-8"
          >
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Powered by Modern Technology
              </h3>
              <p className="text-gray-600">
                Our platform uses industry-leading technologies to ensure reliability and scalability
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
              {[
                { icon: Database, name: 'Supabase', desc: 'Database & Auth' },
                { icon: CreditCard, name: 'Stripe', desc: 'Payments' },
                { icon: Video, name: 'Mux', desc: 'Video Streaming' },
                { icon: Smartphone, name: 'React', desc: 'Frontend' },
                { icon: Shield, name: 'Security', desc: 'Encryption' },
                { icon: Target, name: 'Analytics', desc: 'Tracking' },
                { icon: BarChart3, name: 'Charts', desc: 'Visualization' },
                { icon: Filter, name: 'Search', desc: 'Filtering' },
              ].map((tech) => (
                <motion.div
                  key={tech.name}
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-4 bg-white rounded-lg shadow-sm"
                >
                  <tech.icon className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <div className="font-semibold text-sm text-gray-900">{tech.name}</div>
                  <div className="text-xs text-gray-500">{tech.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
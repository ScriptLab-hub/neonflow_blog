import React from 'react';
import { ThreeHero } from '../components/common/ThreeHero';
import { ParallaxSection } from '../components/common/ParallaxSection';
import { motion, Variants } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const MOCK_POSTS = [
  {
    id: '1',
    title: 'The Future of React Server Components',
    excerpt: 'Exploring how RSCs are changing the landscape of frontend development.',
    image: 'https://picsum.photos/seed/react/800/600',
    tag: 'Development'
  },
  {
    id: '2',
    title: 'Mastering Tailwind CSS Animations',
    excerpt: 'A deep dive into creating smooth, performant animations with utility classes.',
    image: 'https://picsum.photos/seed/css/800/600',
    tag: 'Design'
  },
  {
    id: '3',
    title: 'Web3 and the New Internet',
    excerpt: 'Understanding the decentralized web and what it means for creators.',
    image: 'https://picsum.photos/seed/web3/800/600',
    tag: 'Tech'
  }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

export const HomePage: React.FC = () => {
  return (
    <div className="relative overflow-hidden">
      <ThreeHero />
      
      <section className="container mx-auto px-4 py-16 relative z-10">
        {/* Abstract Parallax Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
           <ParallaxSection offset={100} className="absolute top-20 left-10 opacity-30">
              <div className="w-64 h-64 bg-primary/20 rounded-full blur-[80px]" />
           </ParallaxSection>
           <ParallaxSection offset={-150} className="absolute top-40 right-10 opacity-30">
              <div className="w-96 h-96 bg-secondary/20 rounded-full blur-[100px]" />
           </ParallaxSection>
        </div>

        <div className="flex justify-between items-end mb-10">
          <ParallaxSection offset={-20} className="z-10">
             <div>
               <h2 className="text-3xl font-bold mb-2">Latest Stories</h2>
               <div className="h-1 w-20 bg-primary rounded-full"></div>
             </div>
          </ParallaxSection>
          <Link to="/posts">
            <Button variant="ghost" className="group">
              View all <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {MOCK_POSTS.map((post) => (
            <motion.div
              key={post.id}
              variants={itemVariants}
              className="group relative bg-accent/20 rounded-xl overflow-hidden border border-white/5 hover:border-primary/50 transition-colors h-full"
            >
              <div className="aspect-video overflow-hidden">
                <motion.img 
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <span className="text-xs font-semibold text-primary uppercase tracking-wider">{post.tag}</span>
                <h3 className="text-xl font-bold mt-2 mb-3 group-hover:text-primary transition-colors">{post.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{post.excerpt}</p>
                <Link to={`/posts/${post.id}`}>
                   <Button variant="link" className="p-0 h-auto">Read Article</Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Parallax Feature Section */}
      <section className="py-24 relative overflow-hidden my-12">
        {/* Background skew parallax */}
        <ParallaxSection offset={-50} className="absolute inset-0 z-0">
           <div className="absolute inset-0 bg-primary/5 skew-y-3 scale-110 origin-bottom-right" />
        </ParallaxSection>

        <div className="container mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1">
                <ParallaxSection offset={30}>
                    <h2 className="text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                      Share your voice with the world
                    </h2>
                    <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                        NeonFlow provides the ultimate platform for writers and creators. 
                        Join our community of authors and start publishing beautiful content today.
                        Experience the difference of a platform built for speed and aesthetics.
                    </p>
                    <Button variant="default" size="lg" className="shadow-lg shadow-primary/25">
                      Become an Author
                    </Button>
                </ParallaxSection>
            </div>
            
            <div className="flex-1 flex justify-center relative">
                 <ParallaxSection offset={-40} className="relative z-10 w-full flex justify-center">
                     <div className="relative bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-xl max-w-sm w-full shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h4 className="text-xl font-bold">Creator Dashboard</h4>
                            <div className="flex space-x-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-full bg-primary/20" />
                                <div className="space-y-2 flex-1">
                                    <div className="h-2 bg-white/20 rounded w-3/4" />
                                    <div className="h-2 bg-white/10 rounded w-1/2" />
                                </div>
                            </div>
                            <div className="h-24 bg-black/20 rounded-lg w-full border border-white/5" />
                            <div className="h-2 bg-white/20 rounded w-full" />
                            <div className="h-2 bg-white/20 rounded w-5/6" />
                        </div>
                     </div>
                 </ParallaxSection>
                 
                 {/* Floating background blob for the card */}
                 <ParallaxSection offset={60} className="absolute inset-0 z-0 flex justify-center items-center">
                    <div className="w-72 h-72 bg-gradient-to-br from-secondary to-purple-600 rounded-full blur-3xl opacity-30" />
                 </ParallaxSection>
            </div>
        </div>
      </section>
    </div>
  );
};

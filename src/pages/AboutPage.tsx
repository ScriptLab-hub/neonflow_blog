import React from 'react';
import { AnimatedSection } from '../components/common/AnimatedSection';
import { ParallaxSection } from '../components/common/ParallaxSection';

export const AboutPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 py-20">
            <ParallaxSection offset={-30}>
                <h1 className="text-5xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                    About NeonFlow
                </h1>
            </ParallaxSection>
            
            <AnimatedSection delay={0.2} className="max-w-2xl mx-auto text-center text-xl text-gray-400">
                <p className="mb-6">
                    We are a collective of digital explorers, pushing the boundaries of what's possible on the web.
                    NeonFlow isn't just a blog; it's a living, breathing ecosystem of ideas.
                </p>
                <p>
                    Built with the latest technologies, we aim to provide a reading experience that is as 
                    visually stunning as it is intellectually stimulating.
                </p>
            </AnimatedSection>
        </div>
    );
};

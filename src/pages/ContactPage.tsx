import React from 'react';
import { AnimatedSection } from '../components/common/AnimatedSection';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const ContactPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 py-20 max-w-lg">
            <AnimatedSection>
                <h1 className="text-4xl font-bold mb-4 text-center">Get in Touch</h1>
                <p className="text-gray-400 text-center mb-10">Have a question or just want to say hi?</p>
                
                <form className="space-y-6">
                    <div>
                        <Input placeholder="Your Name" />
                    </div>
                    <div>
                        <Input type="email" placeholder="Your Email" />
                    </div>
                    <div>
                        <textarea 
                            className="w-full h-32 rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Your Message"
                        ></textarea>
                    </div>
                    <Button className="w-full" size="lg">Send Message</Button>
                </form>
            </AnimatedSection>
        </div>
    );
};

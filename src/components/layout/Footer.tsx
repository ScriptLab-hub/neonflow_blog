import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="border-t border-white/10 py-12 mt-20 bg-black/50 backdrop-blur-lg">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    <div>
                        <h3 className="text-lg font-bold mb-4 text-white">NeonFlow</h3>
                        <p className="text-gray-500 text-sm">
                            Thoughts, stories, and ideas from the digital frontier.
                            Designed for the future.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4 text-white">Links</h4>
                        <ul className="space-y-2 text-sm text-gray-500">
                            <li><a href="/" className="hover:text-primary transition-colors">Home</a></li>
                            <li><a href="/posts" className="hover:text-primary transition-colors">Articles</a></li>
                            <li><a href="/about" className="hover:text-primary transition-colors">About</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4 text-white">Connect</h4>
                        <ul className="space-y-2 text-sm text-gray-500">
                            <li>Twitter</li>
                            <li>GitHub</li>
                            <li>Discord</li>
                        </ul>
                    </div>
                </div>
                <div className="text-center text-gray-600 text-xs pt-8 border-t border-white/5">
                    &copy; {new Date().getFullYear()} NeonFlow. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import VisionMission from './components/VisionMission';
import WhatWeOffer from './components/WhatWeOffer';
import Gallery from './components/Gallery';
import Donate from './components/Donate';
import Footer from './components/Footer';
import { ScrollProgressBar } from './components/Motion3D';

function App() {
    return (
        <div className="app" style={{ overflowX: 'hidden' }}>
            <ScrollProgressBar />
            <Navbar />
            <main>
                <div id="home">
                    <Hero />
                </div>
                <div id="about">
                    <About />
                </div>
                <div id="vision">
                    <VisionMission />
                </div>
                <div id="offer">
                    <WhatWeOffer />
                </div>
                <div id="gallery">
                    <Gallery />
                </div>
                <div id="donate">
                    <Donate />
                </div>
            </main>
            <div id="contact">
                <Footer />
            </div>
        </div>
    );
}

export default App;

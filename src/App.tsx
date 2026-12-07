import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Projects } from './pages/Projects';
import { Services } from './pages/Services';
import { Impact } from './pages/Impact';
import { Foundation } from './pages/Foundation';
import { Stories } from './pages/Stories';
import { Partners } from './pages/Partners';
import { Contact } from './pages/Contact';
import { Stream } from './pages/Stream';
import { Publishing } from './pages/Publishing';
import { Studios } from './pages/Studios';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25 }}
        className="w-full"
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          {import.meta.env.DEV && <Route path="/stream" element={<Stream />} />}
          <Route path="/publishing" element={<Publishing />} />
          <Route path="/studios" element={<Studios />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/foundation" element={<Foundation />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </Router>
  );
}

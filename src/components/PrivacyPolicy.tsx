import React from 'react';
import { motion } from 'motion/react';
import { X, Shield } from 'lucide-react';

interface PrivacyPolicyProps {
  onClose: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-8"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white w-full max-w-2xl max-h-[80vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-amber-50 flex items-center justify-between bg-amber-50/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">Privacy Policy</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-amber-100 rounded-full transition-colors text-gray-400 hover:text-amber-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 text-gray-600 leading-relaxed custom-scrollbar">
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-gray-900">Privacy Policy – Jesus Quotes: Daily Blessings & Diary</h1>
            <p className="text-sm font-bold text-amber-600 uppercase tracking-widest">Effective Date: April 6, 2026</p>
          </div>

          <p>This Privacy Policy explains how our app collects, uses, and protects user information.</p>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">1</span>
              Information We Collect
            </h3>
            <p>We may collect limited information to improve user experience, including:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Device information (such as device type, OS version)</li>
              <li>App usage data (pages visited, time spent)</li>
            </ul>
            <p className="font-medium text-gray-900">We do NOT collect personal sensitive information like passwords or private data.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">2</span>
              Diary Data
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Any diary entries written by users are stored securely.</li>
              <li>We do not access, read, or share personal diary content.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">3</span>
              Comments
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Users can post comments publicly.</li>
              <li>Please avoid sharing personal or sensitive information in comments.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">4</span>
              Advertising
            </h3>
            <p>We use third-party advertising services such as Google AdMob to show ads.</p>
            <p>These services may collect:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Device identifiers</li>
              <li>Advertising data</li>
            </ul>
            <p>This helps show relevant ads.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">5</span>
              Data Security
            </h3>
            <p>We take reasonable measures to protect user data and ensure a safe experience.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">6</span>
              Third-Party Services
            </h3>
            <p>Our app may use services like:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Google AdMob (for ads)</li>
              <li>Firebase (for backend services)</li>
            </ul>
            <p>These services may collect data according to their own privacy policies.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">7</span>
              Children’s Privacy
            </h3>
            <p>This app is not intended for children under 13. We do not knowingly collect data from children.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">8</span>
              Changes to This Policy
            </h3>
            <p>We may update this Privacy Policy from time to time. Users are advised to review it periodically.</p>
          </section>

          <section className="space-y-3">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-xs">9</span>
              Contact Us
            </h3>
            <p>If you have any questions, contact us at:</p>
            <p className="font-bold text-amber-600">Email: priyanshugurrani3@gmail.com</p>
          </section>

          <div className="pt-8 border-t border-amber-50 text-xs text-gray-400 italic">
            <p className="mb-2 font-bold uppercase tracking-widest text-gray-500">Disclaimer:</p>
            <p>This app provides content inspired by Biblical teachings and is intended for spiritual and personal reflection. It does not represent any official religious authority.</p>
          </div>
        </div>

        <div className="p-6 bg-gray-50 border-t border-amber-50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-amber-600 text-white px-8 py-3 rounded-2xl font-bold text-sm hover:bg-amber-700 transition-all shadow-lg active:scale-95"
          >
            I Understand
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PrivacyPolicy;

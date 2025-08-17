import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import curImg1 from '/assets/curImg1.jpg';
import curImg2 from '/assets/curImg2.jpg';
import curImg3 from '/assets/curImg3.jpg';
import curImg4 from '/assets/curImg4.jpg';
import curImg5 from '/assets/curImg5.jpg';
import curImg6 from '/assets/curImg6.jpg';
import amazon from '/assets/amazon.png';
import google from '/assets/google.png';
import microsoft from '/assets/microsoft.png';
import goldman from '/assets/goldman.jpeg';
import paypal from '/assets/paypal.png';
import samsung from '/assets/samsung.png';
import salesforce from '/assets/salesforce.png';
import netapp from '/assets/netapp.png';
import hitachi from '/assets/hitachi.png';
import jpmorgan from '/assets/jpmorgan.png';
import ibm from '/assets/ibm.png';
import dell from '/assets/dell.png';
import deloitte from '/assets/deloitte.png';
import kpmg from '/assets/kpmg.png';
import isro from '/assets/isro.png';
import mercedes from '/assets/mercedes.png';
import ey from '/assets/ey.png';
import airtel from '/assets/airtel.jpeg';
import pakcables from '/assets/pakcables.png';
import pia from '/assets/pia.png';
import prl from '/assets/prl.png';

const images = [curImg1, curImg2, curImg3, curImg4, curImg5, curImg6];
const logos = [
  amazon, google, microsoft, goldman, paypal, samsung, salesforce, netapp,
  hitachi, jpmorgan, ibm, dell, deloitte, kpmg, isro, mercedes, ey,
  airtel, pakcables, pia, prl
];

const Home = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  return (
    <div className="flex flex-col items-center bg-gray-100">
      {/* Carousel Section */}
      <div className="flex flex-wrap justify-center items-center p-10 min-h-[80vh] w-full">
        <div className="max-w-md p-4">
          <img src={images[currentIndex]} alt={`Slide ${currentIndex + 1}`} className="rounded-xl shadow-lg w-full h-[350px] object-cover transition-opacity duration-500" />
        </div>
        <div className="max-w-md p-4">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">
            {user ? `Welcome back, ${user.fullName}!` : 'Find Your Dream Job'}
          </h1>
          <p className="text-lg text-gray-700 mb-4">
            {user 
              ? 'Continue your job search journey or manage your applications.'
              : 'We match your skills, experience, and passion with the best job opportunities in the market.'
            }
          </p>
          {user ? (
            <div className="space-y-3">
              <Link to="/dashboard">
                <button className="bg-blue-600 hover:bg-blue-800 text-white py-3 px-6 rounded-full text-lg mr-3">
                  Go to Dashboard
                </button>
              </Link>
              <Link to="/find-job">
                <button className="bg-green-600 hover:bg-green-800 text-white py-3 px-6 rounded-full text-lg">
                  Browse Jobs
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <Link to="/find-job">
                <button className="bg-blue-600 hover:bg-blue-800 text-white py-3 px-6 rounded-full text-lg mr-3">
                  Explore Jobs
                </button>
              </Link>
              <Link to="/signup">
                <button className="bg-green-600 hover:bg-green-800 text-white py-3 px-6 rounded-full text-lg">
                  Get Started
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* How It Works Section */}
      <section className="text-center py-16 bg-gray-100 w-full">
        <h4 className="text-blue-600 text-lg font-semibold">How It Works</h4>
        <h2 className="text-3xl font-bold mb-4">Easy Step To Find and Apply Your Dream Job</h2>
        <p className="text-gray-600 mb-10 max-w-2xl mx-auto">We will help you to find your dream job easily, let us help you manage everything you need</p>
        <div className="flex flex-wrap justify-center gap-6">
          {[
            {
              title: 'Easy to upload Your Best CV and Portfolio',
              desc: 'You can upload your resume, CV, and portfolio directly to Jobbb',
            },
            {
              title: 'You Will Get Job Recommendations',
              desc: 'Get recommendations about job that most suitable for your skills and expertize',
            },
            {
              title: 'Apply for your dream job from the best company',
              desc: 'We will provide recommendations for your choice companies from all over the world',
            },
          ].map((card, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-md w-72 text-left">
              <h3 className="text-blue-600 text-lg font-semibold mb-2">{card.title}</h3>
              <p className="text-gray-700 text-sm leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trusted Companies Section */}
      <div className="text-center py-10 w-full bg-gray-100">
        <h2 className="text-xl font-medium mb-6">
          Our Trusted Companies and Partners <span className="text-blue-600 font-semibold">Get Your Dream Job in</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 justify-items-center max-w-6xl mx-auto">
          {logos.map((logo, i) => (
            <img key={i} src={logo} alt={`Logo ${i}`} className="w-24 h-auto object-contain hover:scale-110 transition-transform" />
          ))}
        </div>
      </div>

      {/* Call to Action Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 py-16 w-full">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Find Your Dream Job?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of job seekers and employers on our platform</p>
          <div className="flex flex-wrap justify-center gap-6">
            {user ? (
              <>
                <Link to="/find-job" className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition duration-200 font-semibold">
                  Browse Jobs
                </Link>
                {user.role === 'employer' && (
                  <Link to="/post-job" className="bg-transparent text-white border-2 border-white px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition duration-200 font-semibold">
                    Post a Job
                  </Link>
                )}
                <Link to="/dashboard" className="bg-transparent text-white border-2 border-white px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition duration-200 font-semibold">
                  My Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/find-job" className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition duration-200 font-semibold">
                  Browse Jobs
                </Link>
                <Link to="/signup" className="bg-transparent text-white border-2 border-white px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition duration-200 font-semibold">
                  Join Now
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

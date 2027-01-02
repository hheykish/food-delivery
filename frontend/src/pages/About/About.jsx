import { useState } from 'react';
import './About.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useContext } from 'react';
import { StoreContext } from '../../Context/StoreContext';

const About = () => {
    const { url } = useContext(StoreContext);
    const [email, setEmail] = useState("");
    const [subscribing, setSubscribing] = useState(false);
    const handleFormSubmit = async (event) => {
        event?.preventDefault();
        if (!email.includes('@')) { toast.error("Please enter a valid email"); return; }
        setSubscribing(true);
        try {
            const r = await axios.post(url + "/api/contact/subscribe", { email });
            if (r.data.success) { toast.success(r.data.message); setEmail(""); }
            else toast.error(r.data.message || "Could not subscribe");
        } catch {
            toast.error("Could not subscribe. Please try again.");
        } finally {
            setSubscribing(false);
        }
    }
    return (
        <div className='about'>
            <div className="about-content">
                <h2 className='about-head'>About Us</h2>
                <h4>Welcome to EatSure - The Food Delivery App!</h4>
                <p>At EatSure, we&rsquo;re dedicated to bringing you the best culinary experiences from your favorite local restaurants, 
                    right to your doorstep. Whether you&rsquo;re craving comfort food classics, gourmet delicacies, or healthy options, 
                    EatSure has something for everyone.</p>
                <h4>Our Mission</h4>
                <p>EatSure is on a mission to redefine the food delivery experience. We&rsquo;re committed to providing seamless ordering, 
                    reliable delivery, and a diverse selection of cuisines to satisfy every palate. With EatSure, enjoy the convenience 
                    of delicious food at your fingertips.</p>
                <h4>How It Works</h4>
                <p>Ordering with EatSure is quick and easy. Simply download our app or visit our website, browse through our curated 
                    selection of restaurants, place your order, and relax while our dedicated delivery team ensures your food arrives 
                    fresh and on time. With EatSure, enjoy peace of mind knowing your cravings will be satisfied with just a few taps.</p>
                <h4>Quality and Safety</h4>
                <p>At EatSure, we prioritize food safety and quality above all else. We partner with top-rated restaurants that adhere 
                    to strict hygiene standards and use only the freshest ingredients. From kitchen to doorstep, we ensure your food is 
                    handled with care and delivered piping hot and ready to enjoy.</p>
                <h4>Community Engagement</h4>
                <p>We&rsquo;re proud to be a part of the communities we serve. EatSure actively supports local restaurants, small businesses, and 
                    community initiatives. By choosing EatSure, you&rsquo;re not just ordering food – you&rsquo;re supporting your neighborhood and 
                    helping it thrive.</p>
                <h4>Contact Us</h4>
                <p>Got questions or feedback? We&rsquo;re here to help! Reach out to our friendly customer support team via phone, email, or 
                    live chat. Your satisfaction is our priority, and we&rsquo;re committed to providing exceptional service every step of 
                    the way.</p>
                <h4>Join Us</h4>
                <p>Join the EatSure family today and experience food delivery reimagined. Whether you&rsquo;re dining solo, hosting a gathering, or 
                    treating your loved ones, let EatSure take care of the food while you focus on creating memories. With EatSure, every meal 
                    is a delight.</p>
                <p><i>Thank you for choosing EatSure - The Food Delivery App, where great food meets convenience!</i></p>
            </div>
            <div className="mailing-list">
                <h2>Join Our Mailing List</h2>
                <p>Subscribe to our mailing list to receive updates, special offers, and more!</p>
                <div className='mailing-list-input'>
                    <input type="email" name="email" placeholder='Enter your email' aria-label='Email address' value={email} onChange={(e) => setEmail(e.target.value)} />
                    <button onClick={handleFormSubmit} disabled={subscribing}>{subscribing ? 'Subscribing…' : 'Subscribe'}</button>
                </div>
            </div>
        </div>
    );
}

export default About;

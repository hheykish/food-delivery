import { useState } from 'react';
import './Contact.css';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useContext } from 'react';
import { StoreContext } from '../../Context/StoreContext';

const Contact = () => {
    const { url } = useContext(StoreContext);
    const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
    const [sending, setSending] = useState(false);

    const handleFormSubmit = async (event) => {
        event.preventDefault();
        setSending(true);
        try {
            const r = await axios.post(url + "/api/contact/message", form);
            if (r.data.success) {
                toast.success(r.data.message);
                setForm({ name: "", email: "", message: "", website: "" });
            } else {
                toast.error(r.data.message || "Could not send message");
            }
        } catch {
            toast.error("Could not send message. Please try again.");
        } finally {
            setSending(false);
        }
    };

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    return (
        <div className='contact'>
            <div className="contact-head">
                <h1>Feel free to connect with us !</h1>
                <p>Tel : +91-2124-567-890</p>
                <p>Mail : contact@eatsure.com</p>
            </div>
            <div className="contact-form">
                <h2>Contact Us</h2>
                <form onSubmit={handleFormSubmit}>
                    <div className='form-group'>
                        <label htmlFor="name">Name:</label>
                        <input type="text" name="name" id="name" placeholder="Your name" value={form.name} onChange={onChange} maxLength={100} required />
                    </div>
                    <div className='form-group'>
                        <label htmlFor="email">Email:</label>
                        <input type="email" name="email" id="email" placeholder="Your email" value={form.email} onChange={onChange} required />
                    </div>
                    <div className='form-group'>
                        <label htmlFor="message">Message:</label>
                        <textarea name="message" id="message" rows="4" placeholder="Your message" value={form.message} onChange={onChange} maxLength={2000} required></textarea>
                    </div>
                    <input type="text" name="website" value={form.website} onChange={onChange} tabIndex="-1" autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
                    <button type="submit" disabled={sending}>{sending ? "Sending…" : "Send Message"}</button>
                </form>
            </div>
        </div>
    );
}

export default Contact;

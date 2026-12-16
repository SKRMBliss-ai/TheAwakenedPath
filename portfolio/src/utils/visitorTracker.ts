import axios from 'axios';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const trackVisitor = async () => {
    try {
        // Check if we've already tracked this session to avoid redundant calls
        if (sessionStorage.getItem('visitor_tracked')) return;

        const response = await axios.get('http://ip-api.com/json/');
        const data = response.data;

        if (data.status === 'fail') {
            console.warn('Location lookup failed:', data.message);
            return;
        }

        const visitorData = {
            ip: data.query || 'unknown',
            city: data.city || 'unknown',
            region: data.regionName || 'unknown',
            country: data.country || 'unknown',
            latitude: data.lat || 0,
            longitude: data.lon || 0,
            org: data.isp || data.org || 'unknown',
            timestamp: serverTimestamp(),
            userAgent: navigator.userAgent,
            deviceName: window.innerWidth < 768 ? 'Mobile' : 'Desktop',
            referrer: document.referrer,
            path: window.location.pathname,
            timeString: new Date().toLocaleString()
        };

        await addDoc(collection(db, 'visitors'), visitorData);
        sessionStorage.setItem('visitor_tracked', 'true');
        console.log('✅ Visitor tracked successfully:', data.country, data.city);
    } catch (error) {
        console.error('❌ Error tracking visitor:', error);
    }
};

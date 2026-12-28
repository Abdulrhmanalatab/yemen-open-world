import './style.css';
const status=document.querySelector('#status');
const endpoint=import.meta.env.VITE_PIXEL_STREAMING_URL;
if(!endpoint){status.textContent='لم يتم ربط خادم Pixel Streaming بعد';}
else {status.textContent='عنوان الخادم مضبوط — يلزم تهيئة مكتبة Pixel Streaming المطابقة لإصدار UE';document.querySelector('#connection').textContent='العنوان مضبوط';}

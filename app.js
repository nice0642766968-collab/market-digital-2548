import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAmbzRxqYFti6IEksy2WunKCVa_v8Gg0F0",
  authDomain: "market-digital-3d10e.firebaseapp.com",
  databaseURL: "https://market-digital-3d10e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "market-digital-3d10e",
  storageBucket: "market-digital-3d10e.firebasestorage.app",
  messagingSenderId: "368580098929",
  appId: "1:368580098929:web:7e005211ceb83b3b9794d0",
  measurementId: "G-Q985QSMDDT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ฟังก์ชันเปิด/ปิด Modal
window.openModal = (id) => document.getElementById(id).classList.remove('hidden');
window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

// ฟังก์ชันลงประกาศสินค้า (Upload Image + Save Data)
const btnUpload = document.getElementById('btn-upload');
if(btnUpload) {
    btnUpload.addEventListener('click', async () => {
        const file = document.getElementById('p-image').files[0];
        const title = document.getElementById('p-title').value;
        const price = document.getElementById('p-price').value;

        if(!file || !title) return alert("กรุณากรอกข้อมูลให้ครบ");

        try {
            // 1. อัปโหลดรูปภาพ
            const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
            const snapshot = await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(snapshot.ref);

            // 2. บันทึกข้อมูลลง Firestore
            await addDoc(collection(db, "products"), {
                title: title,
                price: price,
                imageUrl: downloadURL,
                createdAt: new Date(),
                ownerId: auth.currentUser ? auth.currentUser.uid : "anonymous"
            });

            alert("ลงประกาศสำเร็จ!");
            location.reload();
        } catch (error) {
            console.error(error);
            alert("เกิดข้อผิดพลาด");
        }
    });
}

// ฟังก์ชันดึงข้อมูลสินค้ามาโชว์
async function loadProducts() {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const container = document.getElementById('product-list');
    
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        container.innerHTML += `
            <div class="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition">
                <img src="${data.imageUrl}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <h3 class="font-bold text-lg">${data.title}</h3>
                    <p class="text-blue-600 font-semibold">${data.price} บาท</p>
                    <button class="w-full mt-3 bg-gray-100 py-2 rounded-lg text-sm hover:bg-blue-100">ดูรายละเอียด/แชท</button>
                </div>
            </div>
        `;
    });
}

loadProducts();

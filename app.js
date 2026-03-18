import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs, addDoc, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAmbzRxqYFti6IEksy2WunKCVa_v8Gg0F0",
    authDomain: "market-digital-3d10e.firebaseapp.com",
    projectId: "market-digital-3d10e",
    storageBucket: "market-digital-3d10e.firebasestorage.app",
    messagingSenderId: "368580098929",
    appId: "1:368580098929:web:7e005211ceb83b3b9794d0"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- การจัดการ Modal ---
const modal = document.getElementById("auth-modal");
const loginNavBtn = document.getElementById("login-nav-btn");
const closeModal = document.querySelector(".close-modal");

loginNavBtn.onclick = () => modal.style.display = "flex";
closeModal.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if(e.target == modal) modal.style.display = "none"; };

// --- ระบบแสดงสินค้าตามหมวดหมู่ ---
async function fetchProducts(category = "all") {
    const grid = document.getElementById("product-grid");
    grid.innerHTML = "<p>กำลังโหลดสินค้า...</p>";

    let q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    if (category !== "all") {
        q = query(collection(db, "products"), where("category", "==", category));
    }

    const querySnapshot = await getDocs(q);
    grid.innerHTML = "";

    querySnapshot.forEach((doc) => {
        const item = doc.data();
        grid.innerHTML += `
            <div class="product-card">
                <div class="product-info" style="padding: 15px;">
                    <span class="badge" style="font-size: 0.7rem; background: #e2e8f0; padding: 2px 8px; border-radius: 10px;">${item.category}</span>
                    <h4 style="margin: 10px 0;">${item.title}</h4>
                    <p class="price" style="color: #2563eb; font-weight: 600; font-size: 1.2rem;">฿${item.price}</p>
                    <button class="main-btn" style="padding: 8px; font-size: 0.9rem;">ดูรายละเอียด / แชท</button>
                </div>
            </div>
        `;
    });
}

// คลิกเปลี่ยนหมวดหมู่
document.querySelectorAll(".cat-item").forEach(btn => {
    btn.onclick = () => {
        document.querySelector(".cat-item.active").classList.remove("active");
        btn.classList.add("active");
        fetchProducts(btn.dataset.category);
    };
});

// --- ระบบ Login ---
document.getElementById("auth-form").onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        alert("เข้าสู่ระบบสำเร็จ!");
        modal.style.display = "none";
    } catch (error) {
        alert("ข้อผิดพลาด: " + error.message);
    }
};

// เริ่มต้นโหลดสินค้าทั้งหมด
fetchProducts();

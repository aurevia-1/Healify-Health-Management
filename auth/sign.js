import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getDatabase, ref, set, get } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBepYWrec3xxn7kIv-Y5Fgfe14ltx5DZ6I",
  authDomain: "hospital-management-syst-e3275.firebaseapp.com",
  databaseURL: "https://hospital-management-syst-e3275-default-rtdb.firebaseio.com",
  projectId: "hospital-management-syst-e3275",
  storageBucket: "hospital-management-syst-e3275.appspot.com",
  messagingSenderId: "1090929937024",
  appId: "1:1090929937024:web:xxxxxxx"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const ADMIN_KEY = "healify@@";

const signupForm = document.getElementById('signupForm');
const errorMsg = document.getElementById('errorMsg');

onAuthStateChanged(auth, (user) => {
  if (user) {
    get(ref(db, 'users/' + user.uid)).then(snapshot => {
      if (snapshot.exists()) {
        const role = snapshot.val().role;
        if (role === 'admin') window.location.replace("../hospital/admin-dashboard.html");
        else window.location.replace("../patient/patient-dashboard.html");
      }
    });
  }
});

signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  errorMsg.classList.add('hidden');
  errorMsg.textContent = "";

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const role = document.getElementById('role').value;

  if (role === 'admin') {
    const enteredKey = prompt("Enter Admin Security Key:");
    if (enteredKey !== ADMIN_KEY) {
      alert("Invalid security key! You cannot register as Admin");
      return;
    }
  }

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const uid = userCredential.user.uid;
      return set(ref(db, 'users/' + uid), { name, email, role });
    })
    .then(() => {
      if (role === 'admin') {
        window.location.replace("../hospital/admin-dashboard.html");
      } else {
        window.location.replace("../patient/patient-dashboard.html");
      }
    })
    .catch((error) => {
      errorMsg.textContent = error.message || "Signup error";
      errorMsg.classList.remove('hidden');
    });
});

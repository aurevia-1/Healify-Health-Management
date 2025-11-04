import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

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

const loginForm = document.getElementById('loginForm');
const errorMsg = document.getElementById('errorMsg');

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  errorMsg.textContent = '';
  
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  signInWithEmailAndPassword(auth, email, password)
    .then(userCredential => {
      const uid = userCredential.user.uid;
      return get(ref(db, 'users/' + uid + '/role'));
    })
    .then(snapshot => {
      const role = snapshot.val();
      if(role === 'admin') window.location.href = "../hospital/admin-dashboard.html";
      else if(role === 'patient') window.location.href = "../patient/patient-dashboard.html";
      else throw new Error("Unknown user role");
    })
    .catch(error => {
      errorMsg.textContent = error.message;
    });
});

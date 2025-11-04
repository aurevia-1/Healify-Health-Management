import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue, remove, get } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

function formatTime(time24) {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}


const firebaseConfig = {
  apiKey: "AIzaSyBepYWrec3xxn7kIv-Y5Fgfe14ltx5DZ6I",
  authDomain: "hospital-management-syst-e3275.firebaseapp.com",
  databaseURL: "https://hospital-management-syst-e3275-default-rtdb.firebaseio.com",
  projectId: "hospital-management-syst-e3275",
  storageBucket: "hospital-management-syst-e3275.appspot.com",
  messagingSenderId: "1090929937024",
  appId: "1:1090929937024:web:xxxxxx"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);


const doctorsContainer = document.getElementById("doctorsContainer");
const form = document.getElementById("appointmentForm");
const doctorNameDisplay = document.getElementById("doctorNameDisplay");
const appointmentsList = document.getElementById("appointmentsList");
const userNameSpan = document.querySelector("header h2 span");
const avatarDiv = document.querySelector(".avatar");
const logoutBtn = document.getElementById("logoutBtn");
const dashboardTab = document.getElementById("dashboardTab");
const appointmentsTab = document.getElementById("appointmentsTab");
const dashboardPage = document.getElementById("dashboardPage");
const appointmentsPage = document.getElementById("appointmentsPage");

let selectedDoctorId = null;
let selectedDoctorName = "";
let startTime = "";
let endTime = "";
let currentUserId = null;


onAuthStateChanged(auth, (user) => {
  if (!user) return window.location.href = "login.html";

  currentUserId = user.uid;

  get(ref(db, "users/" + currentUserId)).then((snapshot) => {
    const userData = snapshot.val();
    if (!userData || userData.role !== "patient") {
      window.location.href = "login.html";
      return;
    }

    const name = userData.name || "Patient";
    userNameSpan.textContent = name;
    avatarDiv.textContent = name.charAt(0).toUpperCase();
  });
});


onValue(ref(db, "doctors"), (snapshot) => {
  doctorsContainer.innerHTML = "";
  const doctors = snapshot.val();

  if (!doctors) {
    doctorsContainer.innerHTML = "<p class='text-gray-500'>No doctors found.</p>";
    return;
  }

  Object.entries(doctors).forEach(([key, d]) => {
    const name = d.name || "Unknown";
    const speciality = d.speciality || "N/A";
    const days = d.days || "N/A";
    const sTime = d.startTime || "09:00";
    const eTime = d.endTime || "17:00";
    const firstLetter = name.charAt(0).toUpperCase();

    const card = document.createElement("div");
    card.className = "bg-white rounded-xl p-4 shadow flex justify-between items-center card";
    card.innerHTML = `
      <div class="flex items-center gap-4">
        <div class="avatar">${firstLetter}</div>
        <div>
          <h3 class="font-semibold text-gray-800">${name}</h3>
          <p class="text-sm text-gray-500">${speciality}</p>
          <p class="text-xs text-gray-400">Available: ${days} • ${formatTime(sTime)} - ${formatTime(eTime)}</p>
        </div>
      </div>
      <button 
        data-id="${key}" 
        data-name="${name}" 
        data-start="${sTime}" 
        data-end="${eTime}" 
        class="bookBtn bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700 transition">
        Book
      </button>
    `;
    doctorsContainer.appendChild(card);
  });


  doctorsContainer.querySelectorAll(".bookBtn").forEach((btn) => {
    btn.onclick = (e) => {
      selectedDoctorId = e.target.dataset.id;
      selectedDoctorName = e.target.dataset.name;
      startTime = e.target.dataset.start;
      endTime = e.target.dataset.end;

      doctorNameDisplay.textContent = "Booking with Dr. " + selectedDoctorName;
      form.classList.remove("hidden");
      document.getElementById("appointDate").value = "";
      document.getElementById("appointTime").value = "";
    };
  });
});


document.getElementById("submitAppointment").onclick = function () {
  const name = document.getElementById("patientName").value.trim();
  const phone = document.getElementById("patientPhone").value.trim();
  const address = document.getElementById("patientAddress").value.trim();
  const date = document.getElementById("appointDate").value;
  const time = document.getElementById("appointTime").value;

  if (!selectedDoctorId) return alert("Please select a doctor first.");
  if (!name || !phone || !address || !date || !time)
    return alert("Please fill all fields before booking.");

  const today = new Date().toISOString().split("T")[0];
  if (date < today) return alert("Cannot book in the past");

  const [h1, m1] = startTime.split(":").map(Number);
  const [h2, m2] = endTime.split(":").map(Number);
  const [ht, mt] = time.split(":").map(Number);
  const startMinutes = h1 * 60 + m1;
  const endMinutes = h2 * 60 + m2;
  const selectedMinutes = ht * 60 + mt;

  if (selectedMinutes < startMinutes || selectedMinutes > endMinutes) {
    return alert(
      `Doctor not available at this time. Available between ${formatTime(startTime)} - ${formatTime(endTime)}`
    );
  }

  const newRef = push(ref(db, "appointments"));
  set(newRef, {
    doctorId: selectedDoctorId,
    doctorName: selectedDoctorName,
    date,
    time,
    status: "Pending",
    patientId: currentUserId,
    patientName: name,
    patientPhone: phone,
    patientAddress: address
  }).then(() => {
    alert("Appointment booked successfully!");
    form.classList.add("hidden");
    document.getElementById("appointDate").value = "";
    document.getElementById("appointTime").value = "";
    document.getElementById("patientName").value = "";
    document.getElementById("patientPhone").value = "";
    document.getElementById("patientAddress").value = "";
  });
};


document.getElementById("cancelAppointment").onclick = function () {
  form.classList.add("hidden");
};


onValue(ref(db, "appointments"), (snapshot) => {
  appointmentsList.innerHTML = "";
  const appointments = snapshot.val();

  if (!appointments) {
    appointmentsList.innerHTML = "<p class='text-gray-500'>No appointments found.</p>";
    return;
  }

  Object.entries(appointments).forEach(([key, a]) => {
    if (a.patientId !== currentUserId) return;

    const badgeColor =
      a.status === "Approved"
        ? "bg-green-100 text-green-700"
        : a.status === "Cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";

    const div = document.createElement("div");
    div.className = "flex justify-between items-center bg-white p-4 rounded-lg shadow-sm mb-2";
    div.innerHTML = `
      <div>
        <p class="font-medium text-gray-800">Dr. ${a.doctorName}</p>
        <p class="text-sm text-gray-500">${a.date} at ${formatTime(a.time)}</p>
      </div>
      <div class="flex items-center gap-3">
        <span class="px-3 py-1 text-xs font-semibold rounded-full ${badgeColor}">${a.status}</span>
        <button data-id="${key}" class="cancelBtn text-red-600 text-sm hover:underline">Cancel</button>
      </div>
    `;
    appointmentsList.appendChild(div);
  });

  appointmentsList.querySelectorAll(".cancelBtn").forEach((btn) => {
    btn.onclick = (e) => {
      remove(ref(db, "appointments/" + e.target.dataset.id));
      alert("Appointment cancelled!");
    };
  });
});


document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      dashboardPage.classList.remove('hidden');
      appointmentsPage.classList.add('hidden');
      dashboardTab.classList.add('activeTab');
      appointmentsTab.classList.remove('activeTab');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

dashboardTab.onclick = (e) => {
  e.preventDefault();
  dashboardPage.classList.remove("hidden");
  appointmentsPage.classList.add("hidden");
  dashboardTab.classList.add("activeTab");
  appointmentsTab.classList.remove("activeTab");
};

appointmentsTab.onclick = (e) => {
  e.preventDefault();
  dashboardPage.classList.add("hidden");
  appointmentsPage.classList.remove("hidden");
  dashboardTab.classList.remove("activeTab");
  appointmentsTab.classList.add("activeTab");
};


logoutBtn.onclick = () => {
  signOut(auth)
    .then(() => {
      window.location.href = "../auth/login.html";
    })
    .catch((err) => alert("Logout error: " + err.message));
};

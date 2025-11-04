import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getDatabase, ref, set, onValue, remove, update } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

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
  appId: "1:1090929937024:web:xxxxxxx"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

const addDoctorForm = document.getElementById("addDoctorForm");
const doctorsList = document.getElementById("doctorsList");
const appointmentsList = document.getElementById("appointmentsList");
const totalDoctors = document.getElementById("totalDoctors");
const pendingAppointments = document.getElementById("pendingAppointments");
const approvedAppointments = document.getElementById("approvedAppointments");
const searchInput = document.querySelector("header input[type='text']");
const logoutBtn = document.getElementById("logoutBtn");

addDoctorForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = addDoctorForm.name.value.trim();
  const speciality = addDoctorForm.speciality.value.trim();
  const days = addDoctorForm.days.value.trim();
  const startTime = addDoctorForm.startTime.value.trim();
  const endTime = addDoctorForm.endTime.value.trim();

  if (!name || !speciality || !days || !startTime || !endTime)
    return alert("All fields are required.");

  const docKey = name.toLowerCase().replace(/\s+/g, "_");

  try {
    await set(ref(db, "doctors/" + docKey), {
      name,
      speciality,
      days,
      startTime,
      endTime,
    });
    alert("Doctor added successfully!");
    addDoctorForm.reset();
  } catch (err) {
    alert("Error adding doctor: " + err.message);
  }
});

onValue(ref(db, "doctors"), (snapshot) => {
  doctorsList.innerHTML = "";
  let count = 0;

  if (snapshot.exists()) {
    const data = snapshot.val();
    Object.entries(data).forEach(([key, doc]) => {
      count++;
      const firstLetter = doc.name?.charAt(0).toUpperCase() || "?";

      const card = document.createElement("div");
      card.className =
        "flex flex-col bg-white p-5 rounded-xl shadow card doctorCard";
      card.setAttribute("data-name", doc.name.toLowerCase());
      card.innerHTML = `
        <div class="flex items-center gap-4 mb-3">
          <div class="avatar text-lg bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-full font-semibold">${firstLetter}</div>
          <div>
            <h3 class="text-lg font-semibold text-gray-800">${doc.name}</h3>
            <p class="text-sm text-gray-500">${doc.speciality}</p>
          </div>
        </div>
        <p class="text-gray-600 text-sm"><strong>Days:</strong> ${doc.days}</p>
        <p class="text-gray-600 text-sm mb-3"><strong>Time:</strong> ${formatTime(doc.startTime)} - ${formatTime(doc.endTime)}</p>
        <button data-id="${key}" class="deleteDoctor text-red-500 hover:text-red-700 font-semibold self-end">Delete</button>
      `;
      doctorsList.appendChild(card);
    });
  } else {
    doctorsList.innerHTML = `<p class="text-gray-500 text-center">No doctors found.</p>`;
  }

  totalDoctors.textContent = count;

  document.querySelectorAll(".deleteDoctor").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-id");
      remove(ref(db, "doctors/" + id));
    });
  });
});

searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase();
  document.querySelectorAll(".doctorCard").forEach((card) => {
    const name = card.getAttribute("data-name");
    card.style.display = name.includes(value) ? "flex" : "none";
  });
});

onValue(ref(db, "appointments"), (snapshot) => {
  appointmentsList.innerHTML = "";
  let pending = 0,
    approved = 0;

  if (snapshot.exists()) {
    const data = snapshot.val();
    Object.entries(data).forEach(([key, ap]) => {
      if (ap.status === "Pending") pending++;
      if (ap.status === "Approved") approved++;

      const row = document.createElement("div");
      row.className = "bg-white p-4 rounded-xl shadow space-y-2 border border-gray-100";

      row.innerHTML = `
        <div class="flex justify-between items-center">
          <div>
            <p class="font-semibold text-gray-800">Dr. ${ap.doctorName || "N/A"}</p>
            <p class="text-sm text-gray-500">${ap.date || ""} • ${formatTime(ap.time)}</p>
          </div>
          <select data-id="${key}" class="statusSelect border rounded-lg p-1 text-sm">
            <option ${ap.status === "Pending" ? "selected" : ""}>Pending</option>
            <option ${ap.status === "Approved" ? "selected" : ""}>Approved</option>
            <option ${ap.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
          </select>
        </div>

        <div class="pl-2 mt-2 border-l-4 border-blue-600">
          <p class="text-sm text-gray-700"><strong>Patient:</strong> ${ap.patientName || "N/A"}</p>
          <p class="text-sm text-gray-700"><strong>Phone:</strong> ${ap.patientPhone || "N/A"}</p>
          <p class="text-sm text-gray-700"><strong>Address:</strong> ${ap.patientAddress || "N/A"}</p>
        </div>
      `;

      appointmentsList.appendChild(row);
    });
  } else {
    appointmentsList.innerHTML = `<p class="text-gray-500 text-center">No appointments found.</p>`;
  }

  pendingAppointments.textContent = pending;
  approvedAppointments.textContent = approved;

  document.querySelectorAll(".statusSelect").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const id = e.target.getAttribute("data-id");
      const newStatus = e.target.value;
      update(ref(db, "appointments/" + id), { status: newStatus });
    });
  });
});

logoutBtn.addEventListener("click", () => {
  signOut(auth)
    .then(() => {
      alert("Logged out successfully!");
      window.location.href = "../auth/login.html";
    })
    .catch((error) => alert("Error logging out: " + error.message));
});

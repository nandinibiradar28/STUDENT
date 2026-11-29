
// STUDENT DETAILS
const students = [
    { id: "STU001", name: "Student 1" },
    { id: "STU002", name: "Student 2" },
    { id: "STU003", name: "Student 3" },
    { id: "STU004", name: "Student 4" },
    { id: "STU005", name: "Student 5" },
    { id: "STU006", name: "Student 6" },
    { id: "STU007", name: "Student 7" },
    { id: "STU008", name: "Student 8" },
    { id: "STU009", name: "Student 9" },
    { id: "STU010", name: "Student 10" }
];

// DATA STORAGE
let attendance = JSON.parse(
    localStorage.getItem("attendance")
) || [];

let leaves = JSON.parse(
    localStorage.getItem("leaves")
) || [];

let currentStudent = null;

function saveData() {
    localStorage.setItem("attendance", JSON.stringify(attendance));
    localStorage.setItem("leaves", JSON.stringify(leaves));
}

// LOCAL DATE
function today() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// GENERATE STUDENT LOGIN BUTTONS
const loginButtons = document.getElementById("studentLoginButtons");

students.forEach(student => {
    const button = document.createElement("button");
    button.textContent = `${student.name} (${student.id})`;

    button.addEventListener("click", () => {
        studentLogin(student.id);
    });

    loginButtons.appendChild(button);
});

// SHOW PAGE
function showPage(pageId) {
    ["loginPage", "studentPage", "adminPage"].forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");
}

// STUDENT LOGIN
function studentLogin(id) {
    currentStudent = students.find(s => s.id === id);

    if (!currentStudent) return;

    showPage("studentPage");

    document.getElementById("welcomeStudent").textContent =
        "Welcome " + currentStudent.name + " (" +
        currentStudent.id + ")";

    showStudentDetails();
}

// MARK ATTENDANCE
function markAttendance() {
    const date = today();

    const alreadyMarked = attendance.some(record =>
        record.studentId === currentStudent.id &&
        record.date === date
    );

    if (alreadyMarked) {
        alert("You have already marked today's attendance!");
        return;
    }

    attendance.push({
        studentId: currentStudent.id,
        name: currentStudent.name,
        date: date,
        status: "Present"
    });

    saveData();

    alert("Attendance marked successfully!");
    showStudentDetails();
}

// STUDENT LEAVE REQUEST
document.getElementById("leaveForm").addEventListener(
    "submit", function(event) {

    event.preventDefault();

    const from = document.getElementById("fromDate").value;
    const to = document.getElementById("toDate").value;
    const reason = document.getElementById("leaveReason").value.trim();

    if (from < today() || to < from) {
        alert("Please select valid future leave dates.");
        return;
    }

    if (!reason) {
        alert("Please enter a leave reason.");
        return;
    }

    leaves.push({
        id: Date.now(),
        studentId: currentStudent.id,
        name: currentStudent.name,
        from: from,
        to: to,
        reason: reason,
        status: "Pending"
    });

    saveData();

    alert("Leave request submitted successfully!");

    this.reset();
    showStudentDetails();
});

// DISPLAY STUDENT RECORDS
function showStudentDetails() {
    const attendanceBox =
        document.getElementById("studentAttendance");

    const leaveBox =
        document.getElementById("studentLeaves");

    attendanceBox.innerHTML = "";
    leaveBox.innerHTML = "";

    const myAttendance = attendance.filter(a =>
        a.studentId === currentStudent.id
    );

    if (myAttendance.length === 0) {
        attendanceBox.textContent = "No attendance records yet.";
    }

    myAttendance.forEach(a => {
        const div = document.createElement("div");
        div.className = "record";
        div.textContent = `${a.date} - ${a.status}`;
        attendanceBox.appendChild(div);
    });

    const myLeaves = leaves.filter(l =>
        l.studentId === currentStudent.id
    );

    if (myLeaves.length === 0) {
        leaveBox.textContent = "No leave requests yet.";
    }

    myLeaves.forEach(l => {
        const div = document.createElement("div");
        div.className = "record";
        div.textContent =
            `Leave: ${l.from} to ${l.to} | Reason: ${l.reason} | Status: ${l.status}`;

        leaveBox.appendChild(div);
    });
}

// ADMIN LOGIN
function adminLogin() {
    showPage("adminPage");
    showAdminDashboard();
}

// ADMIN DASHBOARD
function showAdminDashboard() {
    const presentToday = attendance.filter(a =>
        a.date === today() && a.status === "Present"
    );

    const pendingLeaves = leaves.filter(l =>
        l.status === "Pending"
    );

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("presentCount").textContent =
        presentToday.length;

    document.getElementById("pendingCount").textContent =
        pendingLeaves.length;

    // ATTENDANCE TABLE
    const table = document.getElementById("attendanceTable");
    table.innerHTML = "";

    students.forEach(student => {
        const marked = attendance.filter(a =>
            a.studentId === student.id &&
            a.status === "Present"
        );

        const isPresent = marked.some(a => a.date === today());

        const row = document.createElement("tr");

        [
            student.id,
            student.name,
            isPresent ? "Present" : "Not Marked",
            marked.length
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    // LEAVE REQUESTS
    const leaveBox =
        document.getElementById("adminLeaveRequests");

    leaveBox.innerHTML = "";

    if (leaves.length === 0) {
        leaveBox.textContent = "No leave requests received.";
    }

    leaves.forEach(leave => {
        const card = document.createElement("div");
        card.className = "record";

        const details = document.createElement("p");
        details.textContent =
            `${leave.name} (${leave.studentId}) | ` +
            `${leave.from} to ${leave.to} | Reason: ${leave.reason}`;

        const status = document.createElement("p");
        status.textContent = "Status: " + leave.status;

        card.append(details, status);

        if (leave.status === "Pending") {
            const approve = document.createElement("button");
            approve.textContent = "Accept";
            approve.className = "approve";

            approve.addEventListener("click", () => {
                updateLeave(leave.id, "Accepted");
            });

            const reject = document.createElement("button");
            reject.textContent = "Reject";
            reject.className = "reject";

            reject.addEventListener("click", () => {
                updateLeave(leave.id, "Rejected");
            });

            card.append(approve, reject);
        }

        leaveBox.appendChild(card);
    });
}

// ADMIN ACCEPT OR REJECT
function updateLeave(id, newStatus) {
    const request = leaves.find(l => l.id === id);

    if (!request || request.status !== "Pending") return;

    request.status = newStatus;

    saveData();

    alert("Leave request " + newStatus + "!");
    showAdminDashboard();
}

// LOGOUT
function logout() {
    currentStudent = null;
    showPage("loginPage");
}


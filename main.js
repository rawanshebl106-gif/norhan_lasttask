class Student {
  #name;
  #scores;
  #attendance;

  constructor(name, scores, attendance) {
    this.name = name;
    this.scores = scores;
    this.attendance = attendance;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    const cleaned = String(value ?? "").trim();
    if (!cleaned) {
      throw new Error("يرجى إدخال اسم الطالب.");
    }
    this.#name = cleaned;
  }

  get scores() {
    return [...this.#scores];
  }

  set scores(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يجب إدخال درجات المواد الثلاث.");
    }

    const parsed = values.map((val, index) => {
      const raw = String(val ?? "").trim();
      const num = Number(raw);
      if (raw === "" || Number.isNaN(num) || num < 0 || num > 100) {
        throw new Error(`درجة المادة ${index + 1} يجب أن تكون بين 0 و 100.`);
      }
      return num;
    });

    this.#scores = parsed;
  }

  get attendance() {
    return this.#attendance;
  }

  set attendance(value) {
    const raw = String(value ?? "").trim();
    const num = Number(raw);
    if (raw === "" || Number.isNaN(num) || num < 0 || num > 100) {
      throw new Error("نسبة الحضور يجب أن تكون بين 0 و 100.");
    }
    this.#attendance = num;
  }

  getAverage(bonus = 0) {
    const total = this.#scores.reduce((sum, score) => sum + score, 0);
    const avg = total / this.#scores.length + Number(bonus || 0);
    return Math.min(100, Number(avg.toFixed(2)));
  }

  getStatus(bonus = 0) {
    if (this.#attendance < 75) {
      return "حرمان بسبب الغياب";
    }
    return this.getAverage(bonus) >= 50 ? "ناجح" : "راسب";
  }
}

const studentsList = [];

const studentNameInput = document.getElementById("studentName");
const subject1Input = document.getElementById("subject1");
const subject2Input = document.getElementById("subject2");
const subject3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const reportBox = document.getElementById("reportBox");

function showError(message) {
  if (!errorBox) return;
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  if (!errorBox) return;
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function clearInputs() {
  if (studentNameInput) studentNameInput.value = "";
  if (subject1Input) subject1Input.value = "";
  if (subject2Input) subject2Input.value = "";
  if (subject3Input) subject3Input.value = "";
  if (attendanceInput) attendanceInput.value = "";
  studentNameInput?.focus();
}

function renderStudentsList(bonusMap = new Map()) {
  if (!studentsListBox) return;
  studentsListBox.innerHTML = "";

  if (studentsList.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.id = "emptyMsg";
    emptyMsg.className = "text-muted small mb-0";
    emptyMsg.textContent = "لم يتم إضافة أي طالب بعد.";
    studentsListBox.appendChild(emptyMsg);
    return;
  }

  studentsList.forEach((student, index) => {
    const bonus = bonusMap.get(student) || 0;
    const avg = student.getAverage(bonus);
    const status = student.getStatus(bonus);

    let badgeClass = "bg-secondary";
    if (status === "ناجح") badgeClass = "bg-success";
    else if (status === "راسب") badgeClass = "bg-danger";
    else if (status === "حرمان بسبب الغياب") badgeClass = "bg-dark";

    const row = document.createElement("div");
    row.className =
      "list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2";

    const details = document.createElement("div");
    details.innerHTML = `
      <div class="fw-bold">${index + 1}. ${student.name}</div>
      <div class="small text-muted">
        الدرجات: ${student.scores.join(" | ")} — الحضور: ${student.attendance}% — المتوسط: <strong>${avg}</strong>
        ${bonus > 0 ? `<span class="text-success fw-bold"> (+${bonus} رأفة)</span>` : ""}
      </div>
    `;

    const badge = document.createElement("span");
    badge.className = `badge ${badgeClass} rounded-pill px-3 py-2`;
    badge.textContent = status;

    row.appendChild(details);
    row.appendChild(badge);
    studentsListBox.appendChild(row);
  });
}

if (addStudentBtn) {
  addStudentBtn.onclick = function () {
    clearError();

    try {
      const newStudent = new Student(
        studentNameInput?.value,
        [subject1Input?.value, subject2Input?.value, subject3Input?.value],
        attendanceInput?.value
      );

      studentsList.push(newStudent);
      renderStudentsList();
      clearInputs();
    } catch (error) {
      showError(error.message);
    }
  };
}

if (mercyBtn) {
  mercyBtn.onclick = function () {
    clearError();

    if (studentsList.length === 0) {
      showError("لا يوجد طلاب مسجلون لتفعيل لجنة الرأفة.");
      return;
    }

    const mercyBonus = 5;
    const bonusMap = new Map();

    const eligibleStudents = studentsList.filter(
      (student) =>
        student.attendance >= 75 &&
        student.getAverage() >= 45 &&
        student.getAverage() < 50
    );

    eligibleStudents.forEach((student) => {
      bonusMap.set(student, mercyBonus);
    });

    renderStudentsList(bonusMap);

    const overallAverage = Number(
      (
        studentsList.reduce((sum, student) => {
          const bonus = bonusMap.get(student) || 0;
          return sum + student.getAverage(bonus);
        }, 0) / studentsList.length
      ).toFixed(2)
    );

    const beneficiariesHtml =
      eligibleStudents.length > 0
        ? `<ul class="mb-2">${eligibleStudents
            .map(
              (student) =>
                `<li><strong>${student.name}</strong>: المتوسط قبل الرأفة <strong>${student.getAverage()}</strong> ← بعد الرأفة <strong>${student.getAverage(mercyBonus)}</strong></li>`
            )
            .join("")}</ul>`
        : `<p class="mb-2">لا يوجد طلاب مستحقون للرأفة حالياً (المتوسط المطلوب من 45 إلى أقل من 50 بشرط حضور 75% فأكثر).</p>`;

    if (reportBox) {
      reportBox.innerHTML = `
        <div class="alert alert-info border-0 shadow-sm rounded-3 mb-0">
          <h6 class="alert-heading fw-bold mb-2">تقرير لجنة الرأفة النهائي</h6>
          <p class="mb-1">إجمالي الطلاب المسجلين: <strong>${studentsList.length}</strong></p>
          <p class="mb-2">عدد الطلاب المستفيدين من الرأفة (+${mercyBonus}): <strong>${eligibleStudents.length}</strong></p>
          ${beneficiariesHtml}
          <p class="mb-0">المتوسط العام بعد لجنة الرأفة: <strong>${overallAverage}</strong></p>
        </div>
      `;
    }
  };
}

renderStudentsList();
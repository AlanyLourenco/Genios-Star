const STORAGE_KEY = 'geniosStar.students';
const MONTHS = [
  { key: 'jan', label: 'Janeiro' },
  { key: 'feb', label: 'Fevereiro' },
  { key: 'mar', label: 'Março' },
  { key: 'apr', label: 'Abril' },
  { key: 'may', label: 'Maio' },
  { key: 'jun', label: 'Junho' },
  { key: 'jul', label: 'Julho' },
  { key: 'aug', label: 'Agosto' },
  { key: 'sep', label: 'Setembro' },
  { key: 'oct', label: 'Outubro' },
  { key: 'nov', label: 'Novembro' },
  { key: 'dec', label: 'Dezembro' }
];

const profilePageTitle = document.getElementById('profilePageTitle');
const profileSummaryName = document.getElementById('profileSummaryName');
const profileSummaryGrade = document.getElementById('profileSummaryGrade');
const profileSummarySchool = document.getElementById('profileSummarySchool');
const profileSummaryStatus = document.getElementById('profileSummaryStatus');
const profilePhotoPreview = document.getElementById('profilePhotoPreview');
const profilePhotoInput = document.getElementById('profilePhotoInput');
const profileMonthsOverview = document.getElementById('profileMonthsOverview');
const profilePaymentsGrid = document.getElementById('profilePaymentsGrid');
const profileSaveButton = document.getElementById('profileSaveButton');
const profileDeleteButton = document.getElementById('profileDeleteButton');

const fields = {
  name: document.getElementById('profileName'),
  birthDate: document.getElementById('profileBirthDate'),
  parents: document.getElementById('profileParents'),
  whatsapp: document.getElementById('profileWhatsapp'),
  email: document.getElementById('profileEmail'),
  grade: document.getElementById('profileGrade'),
  school: document.getElementById('profileSchool'),
  city: document.getElementById('profileCity'),
  teacher: document.getElementById('profileTeacher'),
  contractType: document.getElementById('profileContractType'),
  notes: document.getElementById('profileNotes')
};

let activeStudentId = null;
let activePhotoDataUrl = '';
let activePayments = createDefaultPayments();

function createDefaultPayments() {
  return MONTHS.reduce((accumulator, month) => {
    accumulator[month.key] = { status: 'pending', paidDate: '', invoiceIssued: false };
    return accumulator;
  }, {});
}

function normalizeStudent(student) {
  const payments = createDefaultPayments();
  const sourcePayments = student.payments && typeof student.payments === 'object' ? student.payments : {};

  MONTHS.forEach((month) => {
    const payment = sourcePayments[month.key] || {};
    payments[month.key] = {
      status: ['paid', 'pending', 'late'].includes(payment.status) ? payment.status : 'pending',
      paidDate: payment.paidDate || '',
      invoiceIssued: Boolean(payment.invoiceIssued)
    };
  });

  return {
    id: student.id,
    photoDataUrl: student.photoDataUrl || '',
    name: student.name || '',
    birthDate: student.birthDate || '',
    parents: student.parents || '',
    whatsapp: student.whatsapp || '',
    email: student.email || '',
    grade: student.grade || '',
    school: student.school || '',
    city: student.city || '',
    teacher: student.teacher || '',
    contractType: student.contractType || 'Mensal',
    notes: student.notes || '',
    payments,
    createdAt: student.createdAt || new Date().toISOString()
  };
}

function getStudents() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeStudent) : [];
  } catch {
    return [];
  }
}

function saveStudents(students) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students.map(normalizeStudent)));
}

function getCurrentMonthKey() {
  return MONTHS[new Date().getMonth()].key;
}

function getQueryParams() {
  return new URLSearchParams(window.location.search);
}

function getSelectedStudent() {
  const params = getQueryParams();
  const studentId = params.get('id');

  if (studentId) {
    return getStudents().find((student) => student.id === studentId) || null;
  }

  return null;
}

function setPhotoPreview(photoDataUrl) {
  if (photoDataUrl) {
    profilePhotoPreview.src = photoDataUrl;
    profilePhotoPreview.classList.add('is-visible');
    return;
  }

  profilePhotoPreview.removeAttribute('src');
  profilePhotoPreview.classList.remove('is-visible');
}

function updateSummary() {
  const currentMonth = activePayments[getCurrentMonthKey()] || { status: 'pending' };
  profilePageTitle.textContent = fields.name.value.trim() || 'Novo Aluno';
  profileSummaryName.textContent = fields.name.value.trim() || 'Sem cadastro';
  profileSummaryGrade.textContent = fields.grade.value.trim() || '-';
  profileSummarySchool.textContent = fields.school.value.trim() || '-';
  profileSummaryStatus.textContent = `Mês atual: ${currentMonth.status === 'paid' ? 'Pago' : currentMonth.status === 'late' ? 'Atrasado' : 'Pendente'}`;
}

function renderPayments() {
  profileMonthsOverview.innerHTML = '';
  profilePaymentsGrid.innerHTML = '';

  MONTHS.forEach((month) => {
    const payment = activePayments[month.key];
    const overview = document.createElement('div');
    overview.className = `month-chip ${payment.status === 'paid' ? 'month-chip--paid' : payment.status === 'late' ? 'month-chip--late' : 'month-chip--pending'}`;
    overview.textContent = `${month.label}: ${payment.status === 'paid' ? 'Pago' : payment.status === 'late' ? 'Atrasado' : 'Pendente'}`;
    profileMonthsOverview.appendChild(overview);

    const row = document.createElement('div');
    row.className = `profile-payment-row ${month.key === getCurrentMonthKey() ? 'profile-payment-row--current' : ''}`;
    row.innerHTML = `
      <strong>${month.label}</strong>
      <label>
        <span>Status</span>
        <select data-payment-status="${month.key}">
          <option value="paid" ${payment.status === 'paid' ? 'selected' : ''}>Pago</option>
          <option value="pending" ${payment.status === 'pending' ? 'selected' : ''}>Pendente</option>
          <option value="late" ${payment.status === 'late' ? 'selected' : ''}>Atrasado</option>
        </select>
      </label>
      <label>
        <span>Data do pagamento</span>
        <input type="date" data-payment-date="${month.key}" value="${payment.paidDate || ''}" />
      </label>
      <label class="finance-flag finance-flag--inline">
        <input type="checkbox" data-payment-invoice="${month.key}" ${payment.invoiceIssued ? 'checked' : ''} />
        <span>Nota fiscal emitida</span>
      </label>
    `;
    profilePaymentsGrid.appendChild(row);
  });
}

function readPaymentState() {
  return MONTHS.reduce((accumulator, month) => {
    const statusInput = profilePaymentsGrid.querySelector(`[data-payment-status="${month.key}"]`);
    const dateInput = profilePaymentsGrid.querySelector(`[data-payment-date="${month.key}"]`);
    const invoiceInput = profilePaymentsGrid.querySelector(`[data-payment-invoice="${month.key}"]`);

    accumulator[month.key] = {
      status: statusInput ? statusInput.value : 'pending',
      paidDate: dateInput ? dateInput.value : '',
      invoiceIssued: Boolean(invoiceInput && invoiceInput.checked)
    };

    return accumulator;
  }, {});
}

function loadStudentIntoForm(student) {
  const currentStudent = student || normalizeStudent({ payments: createDefaultPayments() });
  activeStudentId = currentStudent.id || null;
  activePhotoDataUrl = currentStudent.photoDataUrl || '';
  activePayments = currentStudent.payments || createDefaultPayments();

  fields.name.value = currentStudent.name;
  fields.birthDate.value = currentStudent.birthDate;
  fields.parents.value = currentStudent.parents;
  fields.whatsapp.value = currentStudent.whatsapp;
  fields.email.value = currentStudent.email;
  fields.grade.value = currentStudent.grade;
  fields.school.value = currentStudent.school;
  fields.city.value = currentStudent.city;
  fields.teacher.value = currentStudent.teacher;
  fields.contractType.value = currentStudent.contractType;
  fields.notes.value = currentStudent.notes;

  setPhotoPreview(currentStudent.photoDataUrl);
  renderPayments();
  updateSummary();
  profileDeleteButton.style.display = currentStudent.id ? 'inline-flex' : 'none';
}

function getPhotoDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve(activePhotoDataUrl || '');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

function bindFieldUpdates() {
  Object.values(fields).forEach((field) => {
    field.addEventListener('input', updateSummary);
  });

  profilePhotoInput.addEventListener('change', async () => {
    const file = profilePhotoInput.files && profilePhotoInput.files[0] ? profilePhotoInput.files[0] : null;
    const photoDataUrl = await getPhotoDataUrl(file);
    activePhotoDataUrl = photoDataUrl;
    setPhotoPreview(photoDataUrl);
  });

  profilePaymentsGrid.addEventListener('change', (event) => {
    if (event.target.matches('[data-payment-status], [data-payment-date], [data-payment-invoice]')) {
      activePayments = readPaymentState();
      updateSummary();
    }
  });
}

function handleSave() {
  const students = getStudents();
  const id = activeStudentId || window.crypto?.randomUUID?.() || String(Date.now());
  const existing = students.find((student) => student.id === id);
  const student = normalizeStudent({
    id,
    photoDataUrl: activePhotoDataUrl,
    name: fields.name.value.trim(),
    birthDate: fields.birthDate.value,
    parents: fields.parents.value.trim(),
    whatsapp: fields.whatsapp.value.trim(),
    email: fields.email.value.trim(),
    grade: fields.grade.value.trim(),
    school: fields.school.value.trim(),
    city: fields.city.value.trim(),
    teacher: fields.teacher.value.trim(),
    contractType: fields.contractType.value,
    notes: fields.notes.value.trim(),
    payments: activePayments,
    createdAt: existing ? existing.createdAt : new Date().toISOString()
  });

  const existingIndex = students.findIndex((entry) => entry.id === id);
  if (existingIndex >= 0) {
    students[existingIndex] = student;
  } else {
    students.unshift(student);
  }

  saveStudents(students);
  activeStudentId = id;
  loadStudentIntoForm(student);
  alert('Aluno salvo com sucesso.');
}

function handleDelete() {
  if (!activeStudentId) {
    window.location.href = 'index.html';
    return;
  }

  const confirmDelete = window.confirm('Deseja excluir este aluno?');
  if (!confirmDelete) {
    return;
  }

  const students = getStudents().filter((student) => student.id !== activeStudentId);
  saveStudents(students);
  window.location.href = 'index.html';
}

function initializePage() {
  const student = getSelectedStudent();
  loadStudentIntoForm(student);

  if (!student) {
    profilePageTitle.textContent = 'Novo Aluno';
  }
}

profileSaveButton.addEventListener('click', handleSave);
profileDeleteButton.addEventListener('click', handleDelete);
bindFieldUpdates();
initializePage();

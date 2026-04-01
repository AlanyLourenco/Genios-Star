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

const views = document.querySelectorAll('[data-section]');
const navItems = document.querySelectorAll('[data-view]');
const totalStudentsEl = document.getElementById('totalStudents');
const birthdayCountEl = document.getElementById('birthdayCount');
const overdueCountEl = document.getElementById('overdueCount');
const sidebarBirthdaysEl = document.getElementById('sidebarBirthdays');
const sidebarOverdueEl = document.getElementById('sidebarOverdue');
const studentListEl = document.getElementById('studentList');
const emptyStudentsEl = document.getElementById('emptyStudents');
const financeRowsEl = document.getElementById('financeRows');
const studentSearchInput = document.getElementById('studentSearchInput');
const contractFilter = document.getElementById('contractFilter');
let activeView = 'dashboard';

function createDefaultPayments() {
  return MONTHS.reduce((accumulator, month) => {
    accumulator[month.key] = {
      status: 'pending',
      paidDate: '',
      invoiceIssued: false
    };
    return accumulator;
  }, {});
}

function normalizeStudent(student) {
  const payments = createDefaultPayments();
  const incomingPayments = student.payments && typeof student.payments === 'object' ? student.payments : {};

  MONTHS.forEach((month) => {
    const entry = incomingPayments[month.key] || {};
    payments[month.key] = {
      status: ['paid', 'pending', 'late'].includes(entry.status) ? entry.status : 'pending',
      paidDate: entry.paidDate || '',
      invoiceIssued: Boolean(entry.invoiceIssued)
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

function getCurrentMonthLabel() {
  return MONTHS[new Date().getMonth()].label;
}

function getCurrentMonthEntry(student) {
  return student.payments[getCurrentMonthKey()];
}

function isBirthdayThisMonth(dateValue) {
  if (!dateValue) {
    return false;
  }

  const date = new Date(dateValue);
  return !Number.isNaN(date.getTime()) && date.getMonth() === new Date().getMonth();
}

function countBirthdayStudents(students) {
  return students.filter((student) => isBirthdayThisMonth(student.birthDate)).length;
}

function countOverdueStudents(students) {
  return students.filter((student) => getCurrentMonthEntry(student).status !== 'paid').length;
}

function paymentStatusLabel(status) {
  if (status === 'paid') {
    return 'Pago';
  }

  if (status === 'late') {
    return 'Atrasado';
  }

  return 'Pendente';
}

function paymentStatusClass(status) {
  if (status === 'paid') {
    return 'status--paid';
  }

  if (status === 'late') {
    return 'status--late';
  }

  return 'status--pending';
}

function updateDashboard(students) {
  const birthdays = countBirthdayStudents(students);
  const overdue = countOverdueStudents(students);

  if (totalStudentsEl) {
    totalStudentsEl.textContent = String(students.length);
  }

  if (birthdayCountEl) {
    birthdayCountEl.textContent = String(birthdays);
  }

  if (overdueCountEl) {
    overdueCountEl.textContent = String(overdue);
  }

  if (sidebarBirthdaysEl) {
    sidebarBirthdaysEl.textContent = `${birthdays} aniversariantes no mês`;
  }

  if (sidebarOverdueEl) {
    sidebarOverdueEl.textContent = `${overdue} pendências financeiras`;
  }
}

function renderStudents(students) {
  const searchValue = studentSearchInput ? studentSearchInput.value.trim().toLowerCase() : '';
  const contractValue = contractFilter ? contractFilter.value : 'all';
  const filteredStudents = students.filter((student) => {
    const haystack = [student.name, student.parents, student.whatsapp, student.email, student.grade, student.school, student.city, student.teacher, student.contractType]
      .join(' ')
      .toLowerCase();

    const matchesSearch = !searchValue || haystack.includes(searchValue);
    const matchesContract = contractValue === 'all' || student.contractType === contractValue;

    return matchesSearch && matchesContract;
  });

  studentListEl.innerHTML = '';

  if (filteredStudents.length === 0) {
    emptyStudentsEl.style.display = 'block';
    return;
  }

  emptyStudentsEl.style.display = 'none';

  filteredStudents.forEach((student) => {
    const currentMonthEntry = getCurrentMonthEntry(student);
    const notesSummary = student.notes.trim() ? student.notes.trim().split('\n')[0] : 'Sem anotações registradas';
    const initials = student.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();

    const row = document.createElement('article');
    row.className = 'student-row';
    row.innerHTML = `
      ${student.photoDataUrl ? `<img class="student-row__avatar" src="${student.photoDataUrl}" alt="Foto de ${student.name}" />` : `<div class="student-row__avatar student-row__avatar--placeholder" aria-hidden="true">${initials}</div>`}
      <div class="student-meta">
        <strong class="student-name">${student.name}</strong>
        <small>${student.grade} - ${student.school}</small>
      </div>
      <div class="student-meta">
        <strong>${student.parents}</strong>
        <small>${student.whatsapp}</small>
      </div>
      <div class="student-meta">
        <span class="student-pill">${notesSummary}</span>
        <small>${student.city} | ${student.teacher}</small>
      </div>
      <div class="student-meta student-meta--actions">
        <span class="status ${paymentStatusClass(currentMonthEntry.status)}">${paymentStatusLabel(currentMonthEntry.status)}</span>
        <a class="ghost-button ghost-button--link" href="profile.html?id=${encodeURIComponent(student.id)}">Abrir perfil</a>
      </div>
    `;
    row.addEventListener('click', (event) => {
      if (event.target.closest('a, button, input, select, textarea')) {
        return;
      }

      window.location.href = `profile.html?id=${encodeURIComponent(student.id)}`;
    });
    studentListEl.appendChild(row);
  });
}

function renderFinanceTable(students) {
  financeRowsEl.innerHTML = '';

  if (students.length === 0) {
    const emptyRow = document.createElement('div');
    emptyRow.className = 'finance-row';
    emptyRow.innerHTML = '<div class="finance-row__student">Nenhum aluno cadastrado para controle financeiro</div>';
    financeRowsEl.appendChild(emptyRow);
    return;
  }

  students.forEach((student) => {
    const currentMonthEntry = getCurrentMonthEntry(student);
    const row = document.createElement('div');
    row.className = 'finance-row';
    row.innerHTML = `
      <div class="finance-row__student">${student.name}</div>
      <div class="finance-row__meta"><small>${student.contractType}</small></div>
      <div>
        <select class="status ${paymentStatusClass(currentMonthEntry.status)}" data-status-id="${student.id}">
          <option value="paid" ${currentMonthEntry.status === 'paid' ? 'selected' : ''}>Pago</option>
          <option value="pending" ${currentMonthEntry.status === 'pending' ? 'selected' : ''}>Pendente</option>
          <option value="late" ${currentMonthEntry.status === 'late' ? 'selected' : ''}>Atrasado</option>
        </select>
      </div>
      <label class="finance-flag">
        <input type="checkbox" data-invoice-id="${student.id}" ${currentMonthEntry.invoiceIssued ? 'checked' : ''} />
        <span>${currentMonthEntry.invoiceIssued ? 'Emitida' : 'Emitir'}</span>
      </label>
    `;
    financeRowsEl.appendChild(row);
  });
}

function setActiveView(viewName) {
  activeView = viewName;

  views.forEach((view) => {
    view.classList.toggle('is-active', view.dataset.section === viewName);
  });

  navItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.view === viewName);
  });
}

function bindFilters() {
  [studentSearchInput, contractFilter].forEach((control) => {
    if (!control) {
      return;
    }

    control.addEventListener('input', refreshUI);
    control.addEventListener('change', refreshUI);
  });
}

function bindNavigation() {
  navItems.forEach((item) => {
    item.addEventListener('click', () => setActiveView(item.dataset.view));
  });
}

function bindFinanceEvents() {
  financeRowsEl.addEventListener('change', (event) => {
    const target = event.target;
    const students = getStudents();

    if (target.matches('[data-status-id]')) {
      const id = target.getAttribute('data-status-id');
      const updated = students.map((student) => {
        if (student.id !== id) {
          return student;
        }

        const currentMonthKey = getCurrentMonthKey();
        return {
          ...student,
          payments: {
            ...student.payments,
            [currentMonthKey]: {
              ...student.payments[currentMonthKey],
              status: target.value
            }
          }
        };
      });

      saveStudents(updated);
      refreshUI();
      return;
    }

    if (target.matches('[data-invoice-id]')) {
      const id = target.getAttribute('data-invoice-id');
      const updated = students.map((student) => {
        if (student.id !== id) {
          return student;
        }

        const currentMonthKey = getCurrentMonthKey();
        return {
          ...student,
          payments: {
            ...student.payments,
            [currentMonthKey]: {
              ...student.payments[currentMonthKey],
              invoiceIssued: target.checked
            }
          }
        };
      });

      saveStudents(updated);
      refreshUI();
    }
  });
}

function refreshUI() {
  const students = getStudents();
  updateDashboard(students);
  renderStudents(students);
  renderFinanceTable(students);
}

bindNavigation();
bindFilters();
bindFinanceEvents();
refreshUI();
setActiveView('dashboard');

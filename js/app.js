/*
  Holding Triple A - Sistema de Asistencia y Reportes
  ENE AIEP - Prototipo funcional
  Por ahora los datos quedan en memoria (no hay BD), sirve para mostrar el flujo.
*/

// Trabajadores de prueba. Cada uno tiene una sola empresa asignada
const employees = [
  { run: "15.821.936-0", nombre: "Luis Vilches", empresa: "Austral Corp", estadoCivil: "Casado/a", comuna: "Pudahuel", activo: true, entrada: "08:02", salida: "17:30", estadoAsis: "Presente" },
  { run: "17.432.110-5", nombre: "María González", empresa: "Austral Corp", estadoCivil: "Soltero/a", comuna: "Santiago", activo: true, entrada: "08:15", salida: "17:40", estadoAsis: "Atraso" },
  { run: "16.210.445-2", nombre: "Carlos Muñoz", empresa: "American Tur", estadoCivil: "Casado/a", comuna: "Maipú", activo: true, entrada: "07:55", salida: "17:00", estadoAsis: "Presente" },
  { run: "19.102.334-8", nombre: "Andrea Silva", empresa: "American Tur", estadoCivil: "Divorciado/a", comuna: "Providencia", activo: true, entrada: "08:00", salida: "17:05", estadoAsis: "Presente" },
  { run: "14.987.654-3", nombre: "Jorge Soto", empresa: "Astral Trip", estadoCivil: "Casado/a", comuna: "Las Condes", activo: true, entrada: "08:05", salida: "17:10", estadoAsis: "Presente" },
  { run: "20.345.678-1", nombre: "Valentina Pérez", empresa: "Astral Trip", estadoCivil: "Soltero/a", comuna: "Pudahuel", activo: true, entrada: "08:00", salida: "17:00", estadoAsis: "Presente" }
];

// Login simulado: no valida credenciales, solo entra al panel
function login() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appLayout').style.display = 'block';
  refreshAll();
}

// Vuelve al login
function logout() {
  document.getElementById('appLayout').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
}

// Navegación del menú lateral: oculta todas las secciones y muestra la elegida
function showScreen(id, btn) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  btn.classList.add('active');
}

// Guarda un trabajador nuevo. RUN y nombre son obligatorios
function addEmployee() {
  const run = document.getElementById('txtRun').value.trim();
  const nombre = document.getElementById('txtNombre').value.trim();

  if (!run || !nombre) {
    alert("Por favor complete los campos RUN y Nombre Completo.");
    return;
  }

  employees.push({
    run,
    nombre,
    empresa: document.getElementById('cmbEmpresa').value,
    estadoCivil: document.getElementById('cmbEstadoCivil').value,
    comuna: document.getElementById('cmbComuna').value,
    activo: document.getElementById('chkActivo').checked,
    // horario por defecto mientras no exista el reloj control
    entrada: "08:00",
    salida: "17:00",
    estadoAsis: "Presente"
  });

  clearForm();
  refreshAll();
  alert("Trabajador registrado correctamente con asignación única de empresa.");
}

// Deja en blanco RUN y nombre
function clearForm() {
  document.getElementById('txtRun').value = "";
  document.getElementById('txtNombre').value = "";
}

// Dashboard: cantidad de trabajadores por empresa
function renderKPIs() {
  const empresas = ["Austral Corp", "American Tur", "Astral Trip"];
  document.getElementById('kpiContainer').innerHTML = empresas.map(emp => {
    const count = employees.filter(e => e.empresa === emp).length;
    return `
      <div class="kpi">
        <h3>${emp}</h3>
        <div class="num">${count}</div>
        <small style="color:var(--muted);">Trabajadores activos</small>
      </div>
    `;
  }).join('');
}

// Tabla de la nómina en Gestión de Usuarios
function renderUsers() {
  document.getElementById('usersTableBody').innerHTML = employees.map(e => `
    <tr>
      <td>${e.run}</td>
      <td>${e.nombre}</td>
      <td><span class="badge">${e.empresa}</span></td>
      <td>${e.estadoCivil}</td>
      <td>${e.comuna}</td>
      <td><span class="badge badge-ok">${e.activo ? 'Activo' : 'Inactivo'}</span></td>
    </tr>
  `).join('');
}

// Reporte de asistencia, se puede filtrar por empresa y buscar por nombre o RUN
function renderAttendance() {
  const emp = document.getElementById('filterEmpresaAsis').value;
  const query = document.getElementById('searchEmpAsis').value.toLowerCase();

  const filtered = employees.filter(e =>
    (emp === "TODAS" || e.empresa === emp) &&
    (e.nombre.toLowerCase().includes(query) || e.run.toLowerCase().includes(query))
  );

  document.getElementById('attendanceBody').innerHTML = filtered.map(e => `
    <tr>
      <td>2026-12-09</td>
      <td>${e.run}</td>
      <td>${e.nombre}</td>
      <td>${e.empresa}</td>
      <td>${e.entrada}</td>
      <td>${e.salida}</td>
      <td><span class="badge ${e.estadoAsis === 'Presente' ? 'badge-ok' : 'badge-warn'}">${e.estadoAsis}</span></td>
    </tr>
  `).join('');
}

// Reporte demográfico: cuenta por estado civil y por comuna según la empresa elegida
function renderDemographics() {
  const emp = document.getElementById('filterEmpresaDemo').value;
  const list = employees.filter(e => e.empresa === emp);

  // cuenta cuántos hay de cada valor del campo indicado
  const countBy = (key) => list.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {});

  const ec = countBy('estadoCivil');
  document.getElementById('estadoCivilBody').innerHTML =
    Object.entries(ec).map(([k, v]) => `<tr><td>${k}</td><td><strong>${v}</strong></td></tr>`).join('') ||
    '<tr><td colspan="2">Sin datos</td></tr>';

  const com = countBy('comuna');
  document.getElementById('comunaBody').innerHTML =
    Object.entries(com).map(([k, v]) => `<tr><td>${k}</td><td><strong>${v}</strong></td></tr>`).join('') ||
    '<tr><td colspan="2">Sin datos</td></tr>';
}

// TODO: generar el CSV real, por ahora solo muestra el aviso
function exportCSV() {
  alert("Reporte de asistencia generado y listo para descarga en formato CSV.");
}

// Redibuja todo después de cualquier cambio
function refreshAll() {
  renderKPIs();
  renderUsers();
  renderAttendance();
  renderDemographics();
}

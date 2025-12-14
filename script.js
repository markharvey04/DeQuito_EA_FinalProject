// --- 1. MOCK DATA STORAGE ---
let residents = [
    { id: 1, name: "Juan Dela Cruz", hhid: "HH-001", address: "Purok 1, Centro" },
    { id: 2, name: "Maria Santos", hhid: "HH-002", address: "Purok 3, Riverside" }
];
let documents = [];
let incidents = [];

// --- 2. NAVIGATION FUNCTIONS ---

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    // Show selected section
    document.getElementById(sectionId).classList.add('active');

    // Update Navigation Buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    let btnMap = { 'home': 'btn-home', 'architecture': 'btn-arch', 'systems': 'btn-sys' };
    document.getElementById(btnMap[sectionId]).classList.add('active');
}

function switchSys(sysId) {
    // Hide all modules
    document.querySelectorAll('.sys-module').forEach(mod => mod.style.display = 'none');
    // Show selected module
    document.getElementById('module-' + sysId).style.display = 'block';

    // Update Tab Styles
    document.querySelectorAll('.sys-tab').forEach(tab => tab.classList.remove('active-sys'));
    document.getElementById('tab-' + sysId).classList.add('active-sys');
}

// --- 3. DATA RENDERING ---

function renderData() {
    const risTable = document.getElementById('ris-tbody');
    const disSelect = document.getElementById('dis-select-resident');
    const irsSelect = document.getElementById('irs-select-complainant');

    // Clear existing content
    risTable.innerHTML = '';
    disSelect.innerHTML = '<option value="">-- Select Resident --</option>';
    irsSelect.innerHTML = '<option value="">-- Select Resident --</option>';

    // Loop through residents array
    residents.forEach(res => {
        // Populate Table
        risTable.innerHTML += `<tr>
            <td><b>${res.id}</b></td>
            <td>${res.name}</td>
            <td>${res.address}</td>
        </tr>`;

        // Populate Dropdowns
        const option = `<option value="${res.name}">${res.name}</option>`;
        disSelect.innerHTML += option;
        irsSelect.innerHTML += option;
    });
}

// --- 4. FORM EVENT LISTENERS & PDF LOGIC ---

// RIS: Add New Resident
document.getElementById('form-ris').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('ris-name').value;
    const hhid = document.getElementById('ris-hhid').value;
    const address = document.getElementById('ris-address').value;

    residents.push({ id: residents.length + 1, name, hhid, address });
    renderData();
    this.reset();
    alert("Resident Registered Successfully!");
});

// DIS: Issue Document + Download PDF
document.getElementById('form-dis').addEventListener('submit', function(e) {
    e.preventDefault();
    const recipient = document.getElementById('dis-select-resident').value;
    const type = document.getElementById('dis-type').value;

    if (!recipient) { alert("Please select a resident first."); return; }

    const docId = "DOC-" + (documents.length + 101);
    
    // 1. Generate PDF
    generateDocumentPDF(docId, recipient, type);

    // 2. Add to System
    documents.push({ id: docId, recipient, type });
    const tbody = document.getElementById('dis-tbody');
    tbody.innerHTML += `<tr>
        <td><b>${docId}</b></td>
        <td>${recipient}</td>
        <td><span class="tag tag-dis">${type}</span></td>
    </tr>`;
    
    this.reset();
});

// IRS: File Incident + Download PDF
document.getElementById('form-irs').addEventListener('submit', function(e) {
    e.preventDefault();
    const complainant = document.getElementById('irs-select-complainant').value;
    const type = document.getElementById('irs-type').value;

    if (!complainant) { alert("Please select a complainant."); return; }

    const caseId = "CASE-" + (incidents.length + 501);

    // 1. Generate PDF
    generateIncidentPDF(caseId, complainant, type);

    // 2. Add to System
    incidents.push({ id: caseId, complainant, type });
    const tbody = document.getElementById('irs-tbody');
    tbody.innerHTML += `<tr>
        <td><b>${caseId}</b></td>
        <td>${complainant}</td>
        <td><span class="tag tag-irs">${type}</span></td>
    </tr>`;
    
    this.reset();
});

// --- 5. PDF GENERATION FUNCTIONS ---

function generateDocumentPDF(docId, name, type) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Blue Header
    doc.setFillColor(15, 23, 42); 
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("BARANGAY CONNECT", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text("Official Document System", 105, 30, { align: "center" });

    // Content
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.text(type.toUpperCase(), 105, 60, { align: "center" });

    doc.setFontSize(12);
    doc.text(`Reference ID: ${docId}`, 150, 80);
    doc.text(`Date Issued: ${date}`, 20, 80);
    doc.line(20, 85, 190, 85);

    doc.setFontSize(14);
    doc.text("To Whom It May Concern:", 20, 100);
    doc.text(`This certifies that ${name.toUpperCase()} is a resident of this Barangay.`, 20, 115);
    doc.text(`This document serves as a valid ${type}.`, 20, 125);

    // Footer
    doc.text("Barangay Captain", 150, 200);
    doc.line(140, 195, 200, 195);

    doc.save(`${type}_${name}.pdf`);
}

function generateIncidentPDF(caseId, complainant, type) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Red Header
    doc.setFillColor(239, 68, 68); 
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("INCIDENT REPORT", 105, 20, { align: "center" });

    // Content
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Case ID: ${caseId}`, 20, 60);
    doc.text(`Date: ${date}`, 150, 60);
    doc.line(20, 65, 190, 65);

    doc.setFontSize(14);
    doc.text("INCIDENT DETAILS", 20, 80);
    doc.text(`Complainant: ${complainant}`, 20, 95);
    doc.text(`Type: ${type}`, 20, 105);
    doc.text(`Status: OPEN / UNDER INVESTIGATION`, 20, 115);

    // Footer
    doc.text("Desk Officer", 20, 200);
    doc.line(20, 195, 80, 195);

    doc.save(`Incident_${caseId}.pdf`);
}

// Init
window.onload = renderData;
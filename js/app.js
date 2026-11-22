function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
    }
}

function showPaymentOptions() {
    const category = document.getElementById("category").value;
    const hostlerDiv = document.getElementById("hostlerOptions");
    const dayScholarDiv = document.getElementById("dayScholarOptions");

    if (category === "Hostler") {
        hostlerDiv.style.display = "block";
        dayScholarDiv.style.display = "none";
    } else if (category === "Day Scholar") {
        hostlerDiv.style.display = "none";
        dayScholarDiv.style.display = "block";
    } else {
        hostlerDiv.style.display = "none";
        dayScholarDiv.style.display = "none";
    }
}

function registerStudent() {
    const name = document.getElementById("studentName").value.trim();
    const enrollment = document.getElementById("enrollment").value.trim();
    const category = document.getElementById("category").value;

    if (name === "" || enrollment === "" || category === "") {
        alert("Please fill in all required fields before continuing.");
        return;
    }

    let startingBalance = 0;
    let planType = "None";

    if (category === "Hostler") {
        planType = document.getElementById("messPlan").value;
    } else if (category === "Day Scholar") {
        planType = "Pay-Per-Meal";
        startingBalance = Number(document.getElementById("initialRecharge").value) || 0;
    }

    const newStudent = {
        fullName: name,
        id: enrollment,
        studentType: category,
        plan: planType,
        walletBalance: startingBalance
    };

    localStorage.setItem("currentStudent", JSON.stringify(newStudent));
    alert("Profile created! Welcome to the Smart Mess Portal.");
    window.location.href = "student-dashboard.html";
}

let selectedPlanName = '';

function selectPlan(btn, amount, planName) {
    document.querySelectorAll('.plan-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPlanName = planName;

    const input = document.getElementById('amountInput');
    input.value = amount;
    document.getElementById('payBtn').textContent = `Renew ${planName} (₹${amount})`;
}

function clearPlanSelection() {
    document.querySelectorAll('.plan-btn').forEach(b => b.classList.remove('active'));
    selectedPlanName = '';
    document.getElementById('payBtn').textContent = 'Proceed to Pay';
}

function handlePayment(event) {
    event.preventDefault();
    const amount = Number(document.getElementById('amountInput').value);
    const label = selectedPlanName ? `${selectedPlanName} - ₹${amount}` : `Wallet Top-up - ₹${amount}`;
    
    const saved = JSON.parse(localStorage.getItem("currentStudent"));
    if (saved && !selectedPlanName) {
        saved.walletBalance = (Number(saved.walletBalance) || 0) + amount;
        localStorage.setItem("currentStudent", JSON.stringify(saved));
        const balanceEl = document.getElementById("walletBalanceDisplay");
        if (balanceEl) balanceEl.textContent = `₹${saved.walletBalance}`;
    }

    alert(`Redirecting to payment gateway for ${label}...`);
}

let scanning = true;

function initStudentScanner() {
    const video = document.getElementById('camera-stream');
    const canvasElement = document.getElementById('qr-canvas');
    const errorMsg = document.getElementById('camera-error');
    const resultMsg = document.getElementById('scan-result');
    const canvas = canvasElement.getContext('2d');

    function tick() {
        if (video.readyState === video.HAVE_ENOUGH_DATA && scanning) {
            canvasElement.height = video.videoHeight;
            canvasElement.width = video.videoWidth;
            canvas.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);

            const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert"
            });

            if (code && code.data) {
                scanning = false;
                resultMsg.innerText = "Scanned: " + code.data;
                alert("Success! Mess QR Scanned: " + code.data);
                return;
            }
        }
        if (scanning) requestAnimationFrame(tick);
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(function (stream) {
            video.srcObject = stream;
            video.play();
            requestAnimationFrame(tick);
        })
        .catch(function () {
            if (errorMsg) errorMsg.style.display = "block";
        });
}

function simulateScan() {
    alert("Success! Mess QR Scanned: SAU_MESS_COUNTER_01");
}

function generateQR() {
    const container = document.getElementById("qrcode");
    const qrText = document.getElementById("qr-text");
    if (!container) return;

    const today = new Date().toISOString().slice(0, 10);
    const qrString = "SAU_MESS_" + today;
    container.innerHTML = "";
    new QRCode(container, { text: qrString, width: 200, height: 200 });
    if (qrText) qrText.innerText = "Data: " + qrString;
}
function handleLogin(event, redirectUrl) {
    event.preventDefault();
    window.location.href = redirectUrl;
}

document.addEventListener("DOMContentLoaded", () => {
    const savedStudent = JSON.parse(localStorage.getItem("currentStudent"));

    const walletDisplay = document.getElementById("walletBalanceDisplay");
    if (walletDisplay && savedStudent) {
        walletDisplay.textContent = `₹${savedStudent.walletBalance}`;
    }

    const profileName = document.getElementById("profileName");
    if (profileName && savedStudent) {
        profileName.textContent = savedStudent.fullName;
        document.getElementById("profileId").textContent = savedStudent.id;
        document.getElementById("profileCategory").textContent = savedStudent.studentType;
        
            const initials = savedStudent.fullName
            .split(" ")
            .map(word => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
        document.getElementById("profileAvatar").textContent = initials || "DM";
    }

    if (document.getElementById("camera-stream")) {
        initStudentScanner();
    }

    if (document.getElementById("qrcode")) {
        generateQR();
    }
});
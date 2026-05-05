// --- БАЗИ ДАНИХ ---
let usersDB = {
    "admin@mail.com": { name: "Адміністратор Sпошти", password: "123456" },
    "user@mail.com": { name: "Олександр Коваленко", password: "123456" }
};

let parcelsDB = {
    "UA111111": { senderEmail: "user@mail.com", sender: "Олександр Коваленко", receiver: "Марія Петренко", address: "м. Львів, вул. Франка 10", weight: "2.5", status: "Прямує до відділення", date: "2023-10-25" },
    "UA222222": { senderEmail: "other@mail.com", sender: "Іван Іванов", receiver: "Степан Степанов", address: "м. Київ, вул. Хрещатик 1", weight: "1.0", status: "Отримано", date: "2023-10-20" }
};

let emailsDB = [
    { from: "admin@mail.com", to: "user@mail.com", subject: "Вітаємо в Sпошті!", body: "Дякуємо за реєстрацію в нашому сервісі.", date: new Date().toLocaleDateString() }
];

let currentUser = null; 
let currentUserName = "";

// --- АВТОРИЗАЦІЯ ---
function toggleAuth(mode) {
    document.getElementById('auth-msg').classList.add('hidden');
    if (mode === 'login') {
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('reg-form').classList.add('hidden');
        document.getElementById('btn-show-login').classList.add('active');
        document.getElementById('btn-show-reg').classList.remove('active');
    } else {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('reg-form').classList.remove('hidden');
        document.getElementById('btn-show-login').classList.remove('active');
        document.getElementById('btn-show-reg').classList.add('active');
    }
}

function registerUser(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const msgDiv = document.getElementById('auth-msg');

    if (usersDB[email]) {
        msgDiv.innerHTML = '<p class="error-msg">Користувач з таким Email вже існує!</p>';
        msgDiv.classList.remove('hidden');
        return;
    }

    // Зберігаємо нового користувача
    usersDB[email] = { name: name, password: password };

    msgDiv.innerHTML = '<p class="success-msg">Реєстрація успішна! Тепер увійдіть.</p>';
    msgDiv.classList.remove('hidden');
    document.getElementById('reg-form').reset();
    setTimeout(() => toggleAuth('login'), 2000);
}

function loginUser(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const msgDiv = document.getElementById('auth-msg');

    // Перевірка чи існує юзер і чи збігається пароль
    if (usersDB[email] && usersDB[email].password === password) {
        currentUser = email;
        currentUserName = usersDB[email].name;
        msgDiv.classList.add('hidden');

        // Оновлюємо інформацію в шапці сайту
        document.getElementById('user-display-name').innerText = currentUserName;
        document.getElementById('user-display-email').innerText = currentUser;

        document.getElementById('main-nav').classList.remove('hidden');
        document.getElementById('sender-name').value = currentUserName; 
        
        updateDashboard();
        switchTab('dashboard');
    } else {
        msgDiv.innerHTML = '<p class="error-msg">Невірний email або пароль!</p>';
        msgDiv.classList.remove('hidden');
    }
}

function logoutUser() {
    currentUser = null;
    currentUserName = "";
    document.getElementById('main-nav').classList.add('hidden');
    switchTab('auth');
    document.getElementById('login-form').reset();
}

// --- НАВІГАЦІЯ ---
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(section => section.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById('section-' + tabId).classList.remove('hidden');
    const navBtn = document.getElementById('nav-' + tabId);
    if(navBtn) navBtn.classList.add('active');

    if(tabId === 'dashboard') updateDashboard();
    if(tabId === 'email') loadEmails();
}

// --- ДАШБОРД (Вивід посилок) ---
function updateDashboard() {
    const listDiv = document.getElementById('parcels-list');
    const adminPanel = document.getElementById('admin-search-panel');
    const title = document.getElementById('dashboard-title');
    listDiv.innerHTML = "";

    if (currentUser === 'admin@mail.com') {
        title.innerText = "Кабінет Оператора";
        adminPanel.classList.remove('hidden'); 
        
        for (let track in parcelsDB) {
            listDiv.innerHTML += generateParcelHTML(track, parcelsDB[track]);
        }
    } else {
        title.innerText = "Мої посилки";
        adminPanel.classList.add('hidden');
        
        let hasParcels = false;
        for (let track in parcelsDB) {
            if (parcelsDB[track].senderEmail === currentUser) {
                listDiv.innerHTML += generateParcelHTML(track, parcelsDB[track]);
                hasParcels = true;
            }
        }
        if (!hasParcels) listDiv.innerHTML = "<p>У вас ще немає створених посилок.</p>";
    }
}

function generateParcelHTML(track, parcel) {
    return `
        <div class="status-box">
            <h3>Накладна: ${track}</h3>
            <p><strong>Статус:</strong> ${parcel.status}</p>
            <p><strong>Відправник:</strong> ${parcel.sender} (${parcel.senderEmail})</p>
            <p><strong>Одержувач:</strong> ${parcel.receiver}</p>
            <p><strong>Адреса:</strong> ${parcel.address}</p>
            <p><strong>Вага:</strong> ${parcel.weight} кг</p>
        </div>
    `;
}

// --- ПОШУК ДЛЯ АДМІНА ---
function trackParcel() {
    const trackingNumber = document.getElementById('tracking-input').value.trim().toUpperCase();
    const resultDiv = document.getElementById('tracking-result');
    
    if (!trackingNumber) return;

    const parcel = parcelsDB[trackingNumber];
    if (parcel) {
        resultDiv.innerHTML = generateParcelHTML(trackingNumber, parcel);
    } else {
        resultDiv.innerHTML = '<p class="error-msg">Посилку не знайдено.</p>';
    }
    resultDiv.classList.remove('hidden');
}

// --- ОФОРМЛЕННЯ ПОСИЛКИ ---
function createParcel(event) {
    event.preventDefault();
    const receiver = document.getElementById('receiver-name').value;
    const address = document.getElementById('delivery-address').value;
    const weight = document.getElementById('parcel-weight').value;

    const newTrackNumber = 'UA' + Math.floor(100000 + Math.random() * 900000);

    parcelsDB[newTrackNumber] = {
        senderEmail: currentUser,
        sender: currentUserName,
        receiver: receiver,
        address: address,
        weight: weight,
        status: "Оформлено онлайн",
        date: new Date().toLocaleDateString()
    };

    document.getElementById('parcel-form').reset();
    document.getElementById('sender-name').value = currentUserName;

    const successDiv = document.getElementById('register-success');
    successDiv.innerHTML = `Успішно! Ваш трек-номер: <strong>${newTrackNumber}</strong>`;
    successDiv.classList.remove('hidden');
}

// --- ЛИСТУВАННЯ ---
function loadEmails() {
    const container = document.getElementById('my-emails');
    container.innerHTML = "";
    
    let hasEmails = false;
    emailsDB.forEach(email => {
        if (email.to === currentUser || email.from === currentUser || currentUser === 'admin@mail.com') {
            container.innerHTML += `
                <div class="email-box">
                    <strong>${email.subject}</strong>
                    <p>${email.body}</p>
                    <div class="email-meta">
                        <span>Від: ${email.from}</span>
                        <span>Кому: ${email.to}</span>
                    </div>
                </div>
            `;
            hasEmails = true;
        }
    });

    if (!hasEmails) {
        container.innerHTML = "<p>У вас ще немає повідомлень.</p>";
    }
}

function sendEmail(event) {
    event.preventDefault();
    const toEmail = document.getElementById('email-to').value.trim();
    const subject = document.getElementById('email-subject').value;
    const body = document.getElementById('email-body').value;
    
    emailsDB.unshift({
        from: currentUser,
        to: toEmail,
        subject: subject,
        body: body,
        date: new Date().toLocaleDateString()
    });

    document.getElementById('email-form').reset();
    
    const successDiv = document.getElementById('email-success');
    successDiv.innerHTML = 'Лист успішно надіслано!';
    successDiv.classList.remove('hidden');
    setTimeout(() => successDiv.classList.add('hidden'), 3000);
    
    loadEmails(); 
}

function filterParcels() {
    let input = document.getElementById('search-receiver').value.toLowerCase();
    let boxes = document.querySelectorAll('.status-box');
    
    boxes.forEach(box => {
        let text = box.innerText.toLowerCase();
        box.style.display = text.includes(input) ? "block" : "none";
    });
}
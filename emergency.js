document.addEventListener("DOMContentLoaded", loadContacts);

function saveContact() {
    let name = document.getElementById("nameInput").value.trim();
    let number = document.getElementById("numberInput").value.trim();

    if (name === "" || number === "") {
        alert("Please enter both name and number!");
        return;
    }

    let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
    
    contacts.push({ name, number });
    localStorage.setItem("contacts", JSON.stringify(contacts));

    document.getElementById("nameInput").value = "";
    document.getElementById("numberInput").value = "";

    loadContacts();
}

function loadContacts() {
    let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
    let contactsList = document.getElementById("contactsList");
    let scheduleDropdown = document.getElementById("scheduleContact");

    contactsList.innerHTML = "";
    scheduleDropdown.innerHTML = "";

    contacts.forEach((contact, index) => {
        let li = document.createElement("li");

        li.innerHTML = `
            <div class="contact-info">
                <strong>${contact.name}</strong><br>
                ${contact.number}
            </div>
            <div class="contact-actions">
                <button class="call-btn" onclick="callPerson('${contact.name}', '${contact.number}')">📞</button>
                <button class="edit-btn" onclick="editContact(${index})">✏️</button>
                <button class="delete-btn" onclick="deleteContact(${index})">❌</button>
            </div>
        `;

        contactsList.appendChild(li);

        let option = document.createElement("option");
        option.value = contact.number;
        option.textContent = contact.name;
        scheduleDropdown.appendChild(option);
    });
}

function callPerson(name, number) {
    showNotification(`Calling ${name}...`);

    let callLink = document.createElement("a");
    callLink.href = `tel:${number}`;
    document.body.appendChild(callLink);
    callLink.click();
    document.body.removeChild(callLink);
}

function editContact(index) {
    let contacts = JSON.parse(localStorage.getItem("contacts"));

    let newName = prompt("Enter new name:", contacts[index].name);
    let newNumber = prompt("Enter new number:", contacts[index].number);

    if (newName && newNumber) {
        contacts[index] = { name: newName, number: newNumber };
        localStorage.setItem("contacts", JSON.stringify(contacts));
        loadContacts();
    }
}

function deleteContact(index) {
    let contacts = JSON.parse(localStorage.getItem("contacts"));

    if (confirm(`Are you sure you want to delete ${contacts[index].name}?`)) {
        contacts.splice(index, 1);
        localStorage.setItem("contacts", JSON.stringify(contacts));
        loadContacts();
    }
}

function scheduleCall() {
    let number = document.getElementById("scheduleContact").value;
    let time = document.getElementById("scheduleTime").value;

    if (!number || !time) {
        alert("Please select a contact and time!");
        return;
    }

    let now = new Date();
    let callTime = new Date();
    let hours = time.split(":")[0];
    let minutes = time.split(":")[1];
    
    callTime.setHours(hours);
    callTime.setMinutes(minutes);
    callTime.setSeconds(0);

    // If the scheduled time has already passed for today, schedule for tomorrow
    if (now > callTime) {
        callTime.setDate(callTime.getDate() + 1);
    }

    let delay = callTime - now;

    showNotification(`Emergency call to ${number} scheduled at ${time}`);

    setTimeout(() => {
        callPerson("Scheduled Contact", number);
    }, delay);
}

function startVoiceCommand() {
    let recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    
    recognition.onresult = (event) => {
        let spokenName = event.results[0][0].transcript.toLowerCase();
        let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
        
        let contact = contacts.find(c => c.name.toLowerCase() === spokenName);
        if (contact) callPerson(contact.name, contact.number);
        else alert("Contact not found!");
    };

    recognition.start();
}

function showNotification(message) {
    if (Notification.permission === "granted") {
        new Notification(message);
    } else {
        Notification.requestPermission();
    }
}

let alarm = null;
let recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
let synth = window.speechSynthesis;

// Real-time clock display in 12-hour format with AM/PM
function updateClock() {
    let now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes().toString().padStart(2, '0');
    let seconds = now.getSeconds().toString().padStart(2, '0');
    let ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12 || 12; // Convert 24-hour format to 12-hour

    document.getElementById("clock").innerText = `${hours}:${minutes}:${seconds} ${ampm}`;
}
setInterval(updateClock, 1000);

// Function to convert 24-hour time to 12-hour format with AM/PM
function convertTo12HourFormat(time, ampm) {
    let [hours, minutes] = time.split(":").map(Number);

    // Adjust for AM/PM
    if (ampm === "PM" && hours !== 12) {
        hours += 12; // Convert to 24-hour format if PM and hours are not 12
    }
    if (ampm === "AM" && hours === 12) {
        hours = 0; // Convert 12 AM to 00 hours
    }

    return `${hours % 12 || 12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

// Function to check if a time is in the future
function isFutureTime(alarmTime) {
    let now = new Date();
    let [alarmHours, alarmMinutes, ampm] = alarmTime.match(/\d+/g).map(Number);
    let alarmAmPm = alarmTime.includes("PM") ? "PM" : "AM";

    // Convert to 24-hour format for comparison
    if (alarmAmPm === "PM" && alarmHours !== 12) alarmHours += 12;
    if (alarmAmPm === "AM" && alarmHours === 12) alarmHours = 0;

    let alarmDate = new Date();
    alarmDate.setHours(alarmHours, alarmMinutes, 0, 0);

    // Handle if the time is today or in the future
    if (alarmDate <= now) {
        alarmDate.setDate(alarmDate.getDate() + 1); // Set alarm for the next day if the time is in the past
    }

    return alarmDate > now;
}

// Function to display the latest alarm
function displayAlarm() {
    let alarmList = document.getElementById("alarm-list");
    alarmList.innerHTML = ""; // Remove previous alarms
    if (alarm) {
        let listItem = document.createElement("li");
        listItem.textContent = `Reminder at ${alarm.time}: ${alarm.task}`;
        alarmList.appendChild(listItem);
    }
}

// Function to trigger alarm with popup, sound, and speech
function triggerAlarm(task) {
    let alarmSound = document.getElementById("alarmSound");
    alarmSound.play(); // Play alarm sound

    // Popup alert to show the reminder
    alert(`⏰ Reminder: ${task}`);

    // Text-to-speech to announce the task
    speak(`Reminder: ${task}`);
}

// Text-to-speech function
function speak(message) {
    let utterance = new SpeechSynthesisUtterance(message);
    synth.speak(utterance);
}

// Manual Alarm Set function (works like voice input, with AM/PM)
function setAlarm() {
    let alarmTime = document.getElementById("alarm-time").value; // Time in HH:MM format
    let task = document.getElementById("task").value.trim(); // Task to remind
    let ampm = document.getElementById("ampm").value.toUpperCase(); // AM/PM selector

    // Check if both fields are filled
    if (alarmTime && task) {
        // Convert the input time and AM/PM to 12-hour format
        alarmTime = convertTo12HourFormat(alarmTime, ampm);

        // Check if the alarm time is in the future
        if (isFutureTime(alarmTime)) {
            alarm = { time: alarmTime, task };
            displayAlarm();
            speak(`Alarm set at ${alarmTime} for ${task}`);
            console.log(`Alarm set at ${alarmTime} for ${task}`);  // Debugging message
        } else {
            speak("You cannot set an alarm for a past time.");
            console.log("The alarm time is in the past.");  // Debugging message
        }
    } else {
        speak("Please fill in both the alarm time and task.");
        console.log("Fields are not fully filled.");  // Debugging message
    }
}

// Voice recognition functionality
recognition.onresult = function(event) {
    let transcript = event.results[0][0].transcript.toLowerCase();
    document.getElementById("status").innerText = `You said: ${transcript}`;
    
    let timeMatch = transcript.match(/\d{1,2}:\d{2}/);
    let task = transcript.replace(/set alarm at \d{1,2}:\d{2} for /, "").trim();
    
    if (timeMatch && task) {
        let alarmTime = convertTo12HourFormat(timeMatch[0], transcript.includes("pm") ? "PM" : "AM");
        if (isFutureTime(alarmTime)) {
            alarm = { time: alarmTime, task };
            displayAlarm();
            speak(`Alarm set at ${alarmTime} for ${task}`);
        } else {
            speak("You cannot set an alarm for a past time.");
        }
    } else {
        speak("Sorry, I didn't understand. Please say something like 'Set alarm at 7:30 for medicine'.");
    }
};

// Start voice recognition when the button is clicked
document.getElementById("start-listening-btn").addEventListener("click", function() {
    recognition.start();
    document.getElementById("status").innerText = "Listening...";
});

// Set alarm when the manual "Set Alarm" button is clicked
document.getElementById("set-alarm-btn").addEventListener("click", setAlarm);

// Check the alarm every second to trigger when the current time matches the alarm
setInterval(() => {
    let now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes().toString().padStart(2, '0');
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    let currentTime = `${hours}:${minutes} ${ampm}`;

    // Check if the alarm time matches the current time
    if (alarm && alarm.time === currentTime) {
        triggerAlarm(alarm.task);
        alarm = null; // Remove alarm after it triggers
        displayAlarm();
    }
}, 1000);

// Login Form

document.addEventListener("DOMContentLoaded", function () {
    let loginForm = document.querySelector('.login-form-container');
    let loginBtn = document.querySelector('#login-btn');
    let closeBtn = document.querySelector('#close-login-btn');

    if (loginBtn && loginForm && closeBtn) {
        loginBtn.addEventListener("click", () => {
            loginForm.classList.add("active"); // Show login form
        });

        closeBtn.addEventListener("click", (event) => {
            event.stopPropagation(); // Prevent click from triggering outside click
            loginForm.classList.remove("active"); // Hide login form
        });

        // Click outside to close
        loginForm.addEventListener("click", (event) => {
            if (event.target === loginForm) {
                loginForm.classList.remove("active");
            }
        });
    } else {
        console.error("Login elements not found.");
    }
});
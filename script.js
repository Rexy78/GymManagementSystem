

function loadDashboard() {
    if (!sessionStorage.getItem('user') && !localStorage.getItem('user')) {
        alert("You are not logged in!");
        window.location.href = 'login.html'; 
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const addClassForm = document.getElementById('add-class-form');
    const classesList = document.getElementById('classes-list');
    
    if (addClassForm) {
        addClassForm.addEventListener('submit', function (event) {
            event.preventDefault();

            const class_name = document.getElementById('class_name').value;
            const schedule_time = document.getElementById('schedule_time').value;
            const instructor = document.getElementById('instructor').value;
            const duration = document.getElementById('duration').value;

            fetch('http://localhost:8080/api/classes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ class_name, schedule_time, instructor, duration })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert('Class added successfully!');
                    addClassForm.reset();
                    if (classesList) loadClasses();
                } else {
                    alert('Error: ' + data.message);
                }
            })
            .catch(err => console.error('Error adding class:', err));
        });
    }

    if (classesList) {
        loadClasses();
    }
});

function loadClasses() {
    const list = document.getElementById('classes-list');
    if (!list) return;

    fetch('http://localhost:8080/api/classes')
        .then(response => response.json())
        .then(classes => {
            list.innerHTML = '';

            if (!Array.isArray(classes) || classes.length === 0) {
                list.innerHTML = `<tr><td colspan="4">No classes available</td></tr>`;
                return;
            }

            classes.forEach(cls => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${cls.class_name}</td>
                    <td>${cls.schedule_time}</td>
                    <td>${cls.instructor}</td>
                    <td>${cls.duration}</td>
                   <td><button onclick="deleteClass(${cls.id})">Delete</button></td> 
                `;
                

                list.appendChild(row);
            });
        })
        .catch(err => {
            console.error('Error loading classes:', err);
        });
}


function deleteClass(classId) {
    if (!confirm('Are you sure you want to delete this class?')) return;

    fetch(`http://localhost:8080/api/classes/${classId}`, {
        method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert('Class deleted successfully!');
            loadClasses(); // Refresh class list
        } else {
            alert('Error deleting class.');
        }
    })
    .catch(err => console.error('Error deleting class:', err));
}

async function markAttendance() {
  const userId = document.getElementById('user_id').value;
  const date = document.getElementById('att_date').value;
  const status = document.getElementById('status').value;

  if (!userId || !date || !status) {
    alert("Please enter all fields.");
    return;
  }

  try {
    const response = await fetch('http://localhost:8080/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, date, status })
    });

    const result = await response.json();
    alert(result.message);
  } catch (error) {
    console.error('Fetch error:', error);
    alert("Failed to mark attendance.");
  }
}



async function generateBill() {
  const user_id = document.getElementById('user_id').value;

  if (!user_id) {
    alert("Please enter Member ID.");
    return;
  }

  try {
    const response = await fetch('http://localhost:8080/api/generate-bill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id })
    });

    const result = await response.json();

    if (response.ok) {
      document.getElementById('output').innerHTML =
        `<p><strong>Bill Generated!</strong></p>
         <p>Days Present: ${result.present_days}</p>
         <p>Total Bill: ₹${result.total_bill}</p>`;
    } else {
      document.getElementById('output').innerHTML =
        `<p style="color:red;">Error: ${result.message}</p>`;
      console.error("Backend error:", result.error || result.message);
    }
  } catch (err) {
    console.error("Network error:", err);
    alert("Failed to generate bill.");
  }
}



document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    const responseMsg = document.getElementById("responseMsg");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = {
            name: form.name.value,
            email: form.email.value,
            subject: form.subject.value,
            message: form.message.value
        };

        try {
            const response = await fetch("http://localhost:8080/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            responseMsg.textContent = result.message;

            if (result.success) {
                responseMsg.style.color = "green";
                form.reset();
            } else {
                responseMsg.style.color = "red";
            }
        } catch (error) {
            console.error("Error:", error);
            responseMsg.textContent = "An error occurred. Please try again later.";
            responseMsg.style.color = "red";
        }
    });
});



document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('messagesContainer');

  try {
    const res = await fetch('http://localhost:8080/api/contact-messages');
    const result = await res.json();

    console.log('API Response:', result); 

    if (!result.success) {
      container.innerHTML = `<p class="error">${result.message || 'Failed to load messages.'}</p>`;
      return;
    }

    const messages = Array.isArray(result.messages) ? result.messages : [];

    if (messages.length === 0) {
      container.innerHTML = '<p>No contact messages found.</p>';
      return;
    }

    let html = `
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Subject</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
    `;

    messages.forEach(msg => {
      html += `
        <tr>
          <td>${msg.id ?? ''}</td>
          <td>${escapeHTML(msg.name)}</td>
          <td>${escapeHTML(msg.email)}</td>
          <td>${escapeHTML(msg.subject)}</td>
          <td>${escapeHTML(msg.message)}</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;

  } catch (err) {
    console.error(err);
    container.innerHTML = '<p class="error">Error loading messages.</p>';
  }
});

function escapeHTML(text) {
  if (!text) return '';
  return text.replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
}





function alogout() {
    sessionStorage.removeItem('user');
    localStorage.removeItem('user');
    window.location.href = 'home.html';
}

function ulogout() {
    sessionStorage.removeItem('user');
    localStorage.removeItem('user');
    window.location.href = 'home.html';
}


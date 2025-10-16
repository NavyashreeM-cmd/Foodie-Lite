// login.js

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault(); // prevent page reload

    // Get values from input fields
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // TODO: Add real validation/authentication here
    if (email === "test@example.com" && password === "12345") {
        // If login success, save user details to localStorage
        const user = {
            name: "John Doe", // Replace with actual name field if available
            email: email
        };

        localStorage.setItem("user", JSON.stringify(user));

        // Redirect to profile page
        window.location.href = "profile.html";
    } else {
        alert("Invalid email or password!");
    }
});

$(document).ready(function () {
    var users = [
        { name: "Josh Chung", email: "josh_chung@gmail.com", password: "12345" },
        { name: "Shin Nomoto", email: "shin_nomoto@gmail.com", password: "12345" },
        { name: "Jhobert Ricalde", email: "jhobert_ricalde@gmail.com", password: "12345" },
        { name: "Victor Vasco", email: "victor_vasco@gmail.com", password: "12345" }
    ];

    $("button").click(function (event) {
        event.preventDefault();

        var inputEmail = $("#email").val();
        var inputPassword = $("#password").val();

        $("#email, #password").css("background-color", "white");

        if (inputEmail == "" || inputPassword == "") {
            alert("Please enter both email and password.");
            if (inputEmail == "") {
                $("#email").css("background-color", "red");
            }
            if (inputPassword == "") {
                $("#password").css("background-color", "red");
            }
        } else {
            var isAuthenticated = false;
            var userName = "";

            for (var i = 0; i < users.length; i++) {
                if (users[i].email == inputEmail && users[i].password == inputPassword) {
                    isAuthenticated = true;
                    userName = users[i].name;
                    break;
                }
            }

            if (isAuthenticated) {
                alert("Login successful! Welcome back, " + userName + "!");
                window.location.href = "index.html";
            } else {
                alert("Invalid email or password. Please try again.");
                $("#email").css("background-color", "red");
                $("#password").css("background-color", "red");
            }
        }
    });
});

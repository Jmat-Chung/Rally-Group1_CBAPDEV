$(document).ready(function () {
    $("button").click(function (event) {
        event.preventDefault();

        var fname = $("#fname").val();
        var lname = $("#lname").val();
        var email = $("#email").val();
        var password = $("#password").val();

        $("#fname, #lname, #email, #password").css("background-color", "white");

        if (fname == "" || lname == "" || email == "" || password == "") {
            alert("Please fill out all required fields.");

            if (fname == "") {
                $("#fname").css("background-color", "red");
            }
            if (lname == "") {
                $("#lname").css("background-color", "red");
            }
            if (email == "") {
                $("#email").css("background-color", "red");
            }
            if (password == "") {
                $("#password").css("background-color", "red");
            }
        } else {
            alert("Welcome, " + fname + " " + lname + "! Account created successfully. Please log in");
            window.location.href = "login.html";
        }
    });
});
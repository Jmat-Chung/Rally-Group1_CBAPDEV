$(document).ready(function() {

    //create msg
    $("#chatForm").on("submit", function(event) {

        event.preventDefault(); //stop refresh

        const message = $("#messageInput").val().trim();

        if (message === "") { //blank msg
            return;
        }

        //date and time stuffies
        const now = new Date();
        const timestamp = now.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });
        
        //new chat elements
        const messageRow = $("<div>").addClass("message-row sent");
        const messageBubble = $("<div>").addClass("message-bubble");
        const messageText = $("<p>").text(message);
        const messageTime = $("<span>").addClass("msg-timestamp")
        
        //le edit button
        const editButton = $("<button>").addClass("edit-btn").text("Edit").attr("type", "button");
        
        //le delete button
        const deleteButton = $("<button>").addClass("delete-btn").text("Delete").attr("type", "button");
        
        //put em together
        messageBubble.append(messageText);
        messageBubble.append(messageTime);
        messageBubble.append(editButton);
        messageBubble.append(deleteButton);
        
        messageRow.append(messageBubble);

        const chatContainer = $(".chat-messages-scroll");
        chatContainer.append(messageRow);
        
        //change preview sa html
        $(".messages-item.active .messages-preview").text(message);
        $(".messages-item.active .messages-time").text(timestamp);

        $("#messageInput").val("");

    });

    //edit msg
    $(".chat-messages-scroll").on("click", ".edit-btn", function() {
        
        const messageBubble = $(this).closest(".message-bubble"); //get the msg bubble to edit
        const messageText = messageBubble.find("p").text(); //get msg
        const editedMessage = prompt("Edit:", messageText); //prompt for new msg
        
        //no empty or cancelled edits
        if (editedMessage === null || editedMessage.trim() === "") { 
            return;
        }
        
        messageBubble.find("p").text(editedMessage.trim()); //update msg
        
        const latestMessage = $(".chat-messages-scroll .message-row.sent:last p").text(); //get latest msg
        
        if(messageBubble.closest(".message-row").is($(".chat-messages-scroll .message-row.sent:last"))) { //if it's the latest msg
            $(".messages-item.active .messages-preview").text(latestMessage); //update preview
        }

        messageBubble.find(".msg-timestamp").text(messageBubble.find(".msg-timestamp").text() + " (edited)"); //update timestamp
    });

    //delete msg  
    $(".chat-messages-scroll").on("click", ".delete-btn", function() {
        $(this).closest(".message-row").remove(); //remove msg bubble

        const lastRow = $(".chat-messages-scroll .message-row:last"); //look for last msg
        const latestMessage = lastRow.find("p").text();

        $(".messages-item.active .messages-preview").text(latestMessage);
    });

    $("#login-form").on("click", "#login-btn", function(event) {
        event.preventDefault(); //stop refresh
        
        //setup lang for database connection
        const username = $("#email").val().trim();
        const password = $("#password").val().trim();
           
        //minor error handling
        if(username !== "" && password !== "") {
            window.location.href = "index.html"; //redirect to home page
        } else {
            alert("Please fill in all fields.");
        }
    });

    $("#reg-form").on("click", "#reg-btn", function(event) {
        event.preventDefault(); //stop refresh  
        
        //setup lang for database connection
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();
        const cpassword = $("#cpassword").val().trim();
        const fname = $("#fname").val().trim();
        const lname = $("#lname").val().trim();
        const birthday = $("#birthday").val().trim();
        const username = $("#username").val().trim();
        
        //minor error handling
        if(email === "" || password === "" || cpassword === "" || fname === "" || lname === "" || birthday === "" || username === "") {
            alert("Please fill in all fields.");
            return;
        } else if(password !== cpassword) {
            alert("Passwords do not match.");
            return;
        } else {
            window.location.href = "index.html" //redirect to home page
        }
    });

    $(".settings-popup").on("click", "#edit-profile", function(event) {
        event.preventDefault(); //stop refresh
        //alert("EDIT");

        window.location.href = "profile.html"; //redirect to profile pages
    });

    $(".settings-popup").on("click", "#logout", function(event) {
        event.preventDefault(); //stop refresh
        //alert("LOGOUT");

        window.location.href = "login.html"; //redirect to register page
    });

    $(".settings-popup").on("click", "#delete-account", function(event) {
        event.preventDefault(); //stop refresh
        //alert("DELETE");

        const password = "PASSWORD"; //placeholder since wala pa database

        window.location.href = "register.html"; //redirect to register page
    });

    $("#shareProfileBtn").click(function() {
        $("#shareModal").css("display", "flex");
    });

    //close window
    $("#closeShareBtn").click(function() {
        $("#shareModal").hide();
    });

    //close window pag outside pindot
    $("#shareModal").click(function(event) {
        if (event.target === this) {
            $(this).hide();
        }
    });



    //le copy link salamat stack overflow
    $("#copyLinkBtn").click(async function() {
        const link = $("#profileLink").val();

        try {
            await navigator.clipboard.writeText(link);

            $("#copyLinkBtn").text("Copied!");

            setTimeout(function() {
                $("#copyLinkBtn").text("Copy Link");
            }, 2000);

        } catch (error) {
            alert("Unable to copy link. Please copy it manually.");
        }
    });


    // Open targeted modal
    $(".open-modal-btn").click(function () {
        const targetModal = $(this).attr("data-target");
        $(targetModal).css("display", "flex");
    });

    // Close any open modal via close button
    $(".share-close").click(function () {
        $(this).closest(".share-modal").hide();
    });

    // Close modal when clicking dark overlay
    $(".share-modal").click(function (event) {
        if (event.target === this) {
            $(this).hide();
        }
    });

    $("#msgViewProfile").click(function() {
        window.location.href = "profile.html"; //redirect to profile page
    });

    const tabs = $(".search-filters button");
    const sections = $(".search-results-main > .search-section");

    const categories = [
        "All Results",
        "Players",
        "Groups",
        "Courts",
        "Coaches"
    ];

    //count actual cards yes
    const counts = [sections.find(".result-card").length];

    sections.each(function () {
        counts.push($(this).find(".result-card").length);
    });

    tabs.each(function (index) {
        $(this).text(categories[index] + " (" + counts[index] + ")");
    });

    //switch tab funciton
    function showTab(selectedIndex) {

        tabs.removeClass("active");

        //highlight tab
        tabs.eq(selectedIndex).addClass("active");

        //show matching sections
        sections.each(function (index) {

            if (selectedIndex === 0 || index === selectedIndex - 1) {
                $(this).show();
            } else {
                $(this).hide();
            }

        });
    }

    //handler 
    tabs.on("click", function () {
        const selectedIndex = tabs.index(this);
        showTab(selectedIndex);
    });

    //view all
    $(".search-results-main .section-title a").on("click", function (e) {
        e.preventDefault();

        const sectionIndex = sections.index(
            $(this).closest(".search-section")
        );

        showTab(sectionIndex + 1);
    });
    
    //default
    showTab(0);
});

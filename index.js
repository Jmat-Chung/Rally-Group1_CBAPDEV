$(document).ready(function() {




    // Keep Logged in user between pages
    const pageParams = new URLSearchParams(window.location.search);
    const urlUname = pageParams.get("uname");
    const urlFname = pageParams.get("fname");
    const urlLname = pageParams.get("lname");

    let currentUser = JSON.parse(localStorage.getItem("rallyUser") || "null");

    // Save to localStorage right after login (/success?fname=...&lname=...&uname=...)
    if (urlUname && (urlFname || !currentUser)) {
        currentUser = {
            uname: urlUname,
            fname: urlFname || (currentUser && currentUser.fname) || "",
            lname: urlLname || (currentUser && currentUser.lname) || ""
        };
        localStorage.setItem("rallyUser", JSON.stringify(currentUser));
    }

    // Automatically attach ?uname=... to all internal navbar/sidebar links
    if (currentUser && currentUser.uname) {
        const protectedPaths = [
            "/index", "/success", "/search", "/messages",
            "/community", "/lessons", "/settings", "/profile"
        ];

        $("a[href]").each(function () {
            const href = $(this).attr("href");
            if (!href || href.startsWith("#")) return;

            const linkUrl = new URL(href, window.location.origin);
            if (protectedPaths.includes(linkUrl.pathname) && !linkUrl.searchParams.has("uname")) {
                linkUrl.searchParams.set("uname", currentUser.uname);
                $(this).attr("href", linkUrl.pathname + linkUrl.search);
            }
        });

        
        if (currentUser.fname) {
            $(".sidebar-profile div p:first-child").text(currentUser.fname + " " + currentUser.lname);
        }
    }

    // Sync pfp from server-rendered data-pfp attribute (index.hbs & profile.hbs)
    const serverPfp = $(".sidebar-profile").attr("data-pfp");
    if (currentUser && serverPfp && serverPfp !== "{{pfp}}") {
        currentUser.pfp = serverPfp;
        localStorage.setItem("rallyUser", JSON.stringify(currentUser));
    }

    // Apply saved pfp across navbar, sidebar, post box, and profile header
    // edited stuff here coz its causing issues sa viewprofiel
    if (currentUser && currentUser.pfp) {
        $(".header-buttons img[alt='Profile'], .sidebar-profile img, .post-input img")
            .attr("src", currentUser.pfp);
            
        if (!window.location.pathname.startsWith("/profile/view")) {
            $(".profile-picture").attr("src", currentUser.pfp);
        }
    }

    // Trigger hidden file input when "Change Photo" is clicked
    $("#changePfpBtn").on("click", function () {
        $("#pfpInput").click();
    });

    // Resize image on a canvas and save to MongoDB
    $("#pfpInput").on("change", function () {
        const file = this.files[0];
        if (!file || !currentUser || !currentUser.uname) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const maxSize = 300;
                let width = img.width;
                let height = img.height;

                if (width > height && width > maxSize) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                } else if (height > maxSize) {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                canvas.getContext("2d").drawImage(img, 0, 0, width, height);

                const compressedPfp = canvas.toDataURL("image/jpeg", 0.8);

                $.ajax({
                    url: "/update-pfp",
                    type: "POST",
                    contentType: "application/json",
                    data: JSON.stringify({
                        uname: currentUser.uname,
                        pfp: compressedPfp
                    }),
                    success: function (res) {
                        if (res.success) {
                            currentUser.pfp = res.pfp;
                            localStorage.setItem("rallyUser", JSON.stringify(currentUser));
                            $(".header-buttons img[alt='Profile'], .sidebar-profile img, .post-input img, .profile-picture")
                                .attr("src", res.pfp);
                            alert("Profile picture updated!");
                        }
                    },
                    error: function () {
                        alert("Failed to update profile picture.");
                    }
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    //create msg
    /*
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
    */

    //edit msg
    $(".chat-messages-scroll").on("click", ".edit-btn", function() {
        

        const messageRow = $(this).closest(".message-row");
        const messageID = messageRow.attr("data-message-id");
        const messageText = messageRow.find(".message-bubble p").first().text();
        //const messageBubble = $(this).closest(".message-bubble"); //get the msg bubble to edit
        //const messageText = messageBubble.find("p").text(); //get msg
        const editedMessage = prompt("Edit:", messageText); //prompt for new msg

        const uname = new URLSearchParams(window.location.search).get("uname") || currentUser.uname;

        
        //no empty or cancelled edits
        if (editedMessage === null || editedMessage.trim() === "") { 
            return;
        }

        if (!messageID) { //le error handling
            alert("MessageID is missing.");
            return;
        }

        $.ajax({
            url: "/messages/" + encodeURIComponent(messageID) +
             "?uname=" + encodeURIComponent(uname || ""),
            type: "PUT",
            contentType: "application/json",

            data: JSON.stringify({
                content: editedMessage.trim()
            }),

            success: function(response) {
                if (response.success) {
                    location.reload();
                }
            },

            error: function(xhr) {
                alert(xhr.responseJSON?.message || "Failed to edit message.");
            }
        });
    });

    //delete msg  
    $(".chat-messages-scroll").on("click", ".delete-btn", function() {
        //$(this).closest(".message-row").remove(); //remove msg bubble

        const messageRow = $(this).closest(".message-row"); //look for last msg
        const messageID = messageRow.attr("data-message-id");
        //const latestMessage = lastRow.find("p").text();

        //$(".messages-item.active .messages-preview").text(latestMessage);

        if (!messageID) {
            alert("Message ID is missing.");
            return;
           }

        if (!confirm("Are you sure you want to delete this message?")) {
            return;
        }

        const uname = new URLSearchParams(window.location.search).get("uname");

        $.ajax({
            url: "/messages/" + encodeURIComponent(messageID) +
                 "?uname=" + encodeURIComponent(uname || ""),
            type: "DELETE",

            success: function(response) {
                if (response.success) {
                    location.reload();
                }
            },

            error: function(xhr) {
                alert(xhr.responseJSON?.message || "Failed to delete message.");
            }
        });
    });

    $("#login-form").on("click", "#login-btn", function (event) {
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();

        if (email === "" || password === "") {
            event.preventDefault();
            alert("Please fill in all fields.");
            return;
        }
    });

    $("#reg-form").on("click", "#reg-btn", function (event) {
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();
        const cpassword = $("#cpassword").val().trim();
        const fname = $("#fname").val().trim();
        const lname = $("#lname").val().trim();
        const birthday = $("#birthday").val().trim();
        const username = $("#username").val().trim();

        if (email === "" || password === "" || cpassword === "" || fname === "" || lname === "" || birthday === "" || username === "") {
            event.preventDefault();
            alert("Please fill in all fields.");
            return;
        } else if (password !== cpassword) {
            event.preventDefault();
            alert("Passwords do not match.");
            return;
        }
    });

    $(".settings-popup").on("click", "#edit-profile", function (event) {
        event.preventDefault();
        const u = currentUser ? "?uname=" + currentUser.uname : "";
        window.location.href = "/profile" + u;
    });

    $(".settings-popup").on("click", "#logout", function (event) {
        event.preventDefault();
        localStorage.removeItem("rallyUser");
        window.location.href = "/login";
    });

    //delete acc popup
    $("#delete-account").click(function(event) {
        event.preventDefault();

        $("#deleteConfirmInput").val("");
        $("#confirmDeleteBtn").prop("disabled", true);

        $("#deleteConfirmModal").addClass("is-open");
        $("#deleteConfirmInput").trigger("focus");
    });

    //CONFIRM to delete
    $("#deleteConfirmInput").on("input", function() {

        const confirmation = $(this).val().trim();

        $("#confirmDeleteBtn").prop(
            "disabled",
            confirmation !== "CONFIRM"
        );
    });

    //cancel delete
    $("#cancelDeleteBtn").click(function() {
        $("#deleteConfirmModal").removeClass("is-open");
        $("#deleteConfirmInput").val("");
        $("#confirmDeleteBtn").prop("disabled", true);
    });

    //confirm delete
    $("#confirmDeleteBtn").click(function() {

        if ($("#deleteConfirmInput").val().trim() !== "CONFIRM") {
            return;
        }

        //placeholder
        window.location.href ="/register";
    });

    //close when outside is clicked
    $("#deleteConfirmModal").click(function(event) {

        if (event.target === this) {
            $(this).removeClass("is-open");
        }
    });

    //close w escape
    $(document).on("keydown", function(event) {

        if (event.key === "Escape") {
            $("#deleteConfirmModal").removeClass("is-open");
        }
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

    $("#msgViewProfile").click(function () {
        const u = currentUser ? "?uname=" + currentUser.uname : "";
        window.location.href = "/profile" + u;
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

    //posting stuff
    
    // CREATE POST FUNCTIONALITY

    let selectedPhoto = null;
    let selectedVideo = null;
    let previewUrls = [];

    // Open file explorer
    $("#addPhotoBtn").click(function() {
        $("#postPhotoFile").click();
    });

    $("#addVideoBtn").click(function() {
        $("#postVideoFile").click();
    });

    // When a photo is selected
    $("#postPhotoFile").change(function() {
        selectedPhoto = this.files[0] || null;
        showPostPreview();
    });

    // When a video is selected
    $("#postVideoFile").change(function() {
        selectedVideo = this.files[0] || null;
        showPostPreview();
    });

    // Display photo/video previews
    function showPostPreview() {
        // Clean up old preview URLs
        previewUrls.forEach(function(url) {
            URL.revokeObjectURL(url);
        });

        previewUrls = [];

        const preview = $("#postPreview");
        preview.empty();

        if (selectedPhoto) {
            const photoURL = URL.createObjectURL(selectedPhoto);
            previewUrls.push(photoURL);

            const image = $("<img>")
                .attr("src", photoURL)
                .attr("alt", "Photo preview");

            const removeButton = $("<button>")
                .attr("type", "button")
                .text("Remove Photo")
                .click(function() {
                    selectedPhoto = null;
                    $("#postPhotoFile").val("");
                    showPostPreview();
                });

            preview.append(image, removeButton);
        }

        if (selectedVideo) {
            const videoURL = URL.createObjectURL(selectedVideo);
            previewUrls.push(videoURL);

            const video = $("<video>")
                .attr("src", videoURL)
                .prop("controls", true);

            const removeButton = $("<button>")
                .attr("type", "button")
                .text("Remove Video")
                .click(function() {
                    selectedVideo = null;
                    $("#postVideoFile").val("");
                    showPostPreview();
                });

            preview.append(video, removeButton);
        }
    }

    //post button
    /**
    $("#postRallyBtn").click(function() {

        const content = $("#postContent").val().trim();

        //no empty posts
        if (content === "" && !selectedPhoto && !selectedVideo) {
            alert("Please write something or attach a photo/video.");
            return;
        }

        //post container
        const newPost = $("<article>").addClass("post");

        //post info
        const postInfo = $("<div>").addClass("post-info");

        //const author = $("<span>").addClass("post-author").text("placeholder");
        const username = $("#postRallyBtn").attr("data-uname");
        const author = $("<span>").addClass("post-author").text("@" + username);
        
        const time = $("<span>").addClass("post-time").text("Just now");

        postInfo.append(author, time);
        newPost.append(postInfo);

        const editPostBtn = $("<button>").attr("type", "button").addClass("edit-post-btn").text("Edit");
        const deletePostBtn = $("<button>").attr("type", "button").addClass("delete-post-btn").text("Delete");

        postInfo.append(author, time, editPostBtn, deletePostBtn);
        newPost.append(postInfo);

        //add post text
        if (content !== "") {
            const description = $("<p>").addClass("post-description").text(content);

            newPost.append(description);
        }

        //add media
        const mediaContainer = $("<div>").addClass("new-post-media");

        if (selectedPhoto) {
            const photoURL = URL.createObjectURL(selectedPhoto);

            const image = $("<img>").attr("src", photoURL).attr("alt", "Post photo");

            //remove photo button
            const removePhotoBtn = $("<button>").attr("type", "button").addClass("remove-post-photo-btn").text("Remove Photo");

            //container for photo and button
            const photoContainer = $("<div>").addClass("post-photo-container");

            photoContainer.append(image, removePhotoBtn);
            mediaContainer.append(photoContainer);
        }


        if (selectedVideo) {
            const videoURL = URL.createObjectURL(selectedVideo);

            const video = $("<video>")
                .attr("src", videoURL)
                .prop("controls", true);

            mediaContainer.append(video);
        }

        newPost.append(mediaContainer);

        //use post layout
        const postActions = $("<div>")
            .addClass("post-actions");

        postActions.append(
            $("<span>").text("0 Comments"),
            $("<span>").text("0 Likes"),
            $("<span>").text("Share")
        );

        newPost.append(postActions);

        //attach new post above old
        $(".main-feed .feed-filters").after(newPost);

        //clear post container
        $("#postContent").val("");

        selectedPhoto = null;
        selectedVideo = null;

        $("#postPhotoFile").val("");
        $("#postVideoFile").val("");

        showPostPreview();
        
    });
    **/

    $("#postRallyBtn").click(function() {

    const postTitle = $("#postTitle").val().trim();
    const postCaption = $("#postContent").val().trim();
    const uname = $(this).attr("data-uname");

    if (!postCaption) {
        alert("Please write something.");
        return;
    }

    if (selectedPhoto || selectedVideo) {
        alert("Photo and video uploading has not been implemented yet.");
        return;
    }

    $.ajax({
        url: "/index",
        type: "POST",
        contentType: "application/json",

        data: JSON.stringify({
            uname: uname,
            postTitle: postTitle,
            postCaption: postCaption
        }),

        success: function(response) {
            if (response.success) {
                $("#postTitle").val("");
                $("#postContent").val("");
                alert("Post created successfully!");
                location.reload();
            }
        },

        error: function() {
            alert("Failed to create post.");
        }
    });

});
    
    //delete post 
    $(".main-feed").on("click", ".delete-post-btn", function() {

        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");

        if (!confirm("Are you sure you want to delete this post?")) {
            return;
        }

        $.ajax({
            url: "/index/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(currentUser.uname),
            type: "DELETE",

            success: function (response) {
                if (response.success) {
                    post.remove();
                    alert("Post deleted successfully!");
                }
            },

            error: function (xhr) {
                alert(xhr.responseJSON?.message || "Failed to delete post.");
            }
        });
    });

    
    //edit post
    $(".main-feed").on("click", ".edit-post-btn", function() {

        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");

        //prevent multiple text areas
        if (post.find(".edit-post-textarea").length > 0) {
            return;
        }

        const title = post.find(".post-title").first();
        const description = post.find(".post-description").first();

        const originalTitle = title.text().trim();
        const originalCaption = description.text().trim();

        //title input
        const titleInput = $("<input>").attr("type", "text").addClass("edit-post-title").val(originalTitle);

        //create editable text area
        const editTextarea = $("<textarea>").addClass("edit-post-textarea").val(originalCaption);

        //save button
        const saveBtn = $("<button>").attr("type", "button").addClass("save-post-btn").text("Save");

        //cancel button
        const cancelBtn = $("<button>").attr("type", "button").addClass("cancel-post-btn").text("Cancel");
        
        //edit button
        const editActions = $("<div>").addClass("edit-post-actions").append(saveBtn, cancelBtn);

        //hide old stuffies
        title.hide();
        description.hide();

        title.after(titleInput);
        description.after(editTextarea, editActions);

        //save edit
        saveBtn.click(function() {

            const updatedTitle = titleInput.val().trim();
            const updatedCaption = editTextarea.val().trim();

            if (!updatedCaption) {
                alert("Post content cannot be empty.");
                return;
            }

            saveBtn.prop("disable", true);

            $.ajax({
                url: "/index/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(currentUser.uname),
                type: "PUT",
                contentType: "application/json",

                data: JSON.stringify({
                    postTitle: updatedTitle,
                    postCaption: updatedCaption
                }),

                success: function (response) {
                    if (response.success) {

                        title.text(response.post.postTitle).show();
                        description.text(response.post.postCaption).show();

                        titleInput.remove();
                        editTextarea.remove();
                        editActions.remove();

                        alert("Post updated successfully!");
                    }
                },

                error: function (xhr) {
                    alert(xhr.responseJSON?.message || "Failed to update post.");
                },

                complete: function () {
                    saveBtn.prop("disabled", false);
                }
            });
        });

        //cancel edit
        cancelBtn.click(function () {
            title.show();
            description.show();

            titleInput.remove()
            editTextarea.remove();
            editActions.remove();
        });
    });

    $(".main-feed").on("click", ".remove-post-photo-btn", function() {

        const photoContainer = $(this).closest(".post-photo-container");

        if (confirm("Are you sure you want to remove this photo?")) {

            const photoURL = photoContainer.find("img").attr("src");

            //remove
            if (photoURL && photoURL.startsWith("blob:")) {
                URL.revokeObjectURL(photoURL);
            }

            photoContainer.remove();
        }
    });

    // PROFILE TABS

    $(".profile-tabs").on("click", "a[data-tab]", function (event) {
        event.preventDefault();

        const selectedTab = $(this).attr("data-tab");

        // Remove active class from all tabs
        $(".profile-tabs a").removeClass("active");

        // Activate the selected tab
        $(this).addClass("active");

        // Hide all tab sections
        $(".profile-tab-content").removeClass("active");

        // Show the selected section
        $("#" + selectedTab + "-tab").addClass("active");
    });

    // SAVE MATCH

    $("#matchForm").on("submit", function (event) {
        event.preventDefault();

        $.ajax({
            url: "/statistics/match",
            type: "POST",
            data: $(this).serialize(),

            success: function (response) {
                if (response.success) {
                    alert("Match recorded successfully!");
                    location.reload();
                } else {
                    alert(response.message);
                }
            },

            error: function (xhr) {
                alert(xhr.responseJSON?.message || "Failed to save match.");
            }
        });
    });

    // SAVE PRACTICE

    $("#practiceForm").on("submit", function (event) {
        event.preventDefault();

        $.ajax({
            url: "/statistics/practice",
            type: "POST",
            data: $(this).serialize(),

            success: function (response) {
                if (response.success) {
                    alert("Practice recorded successfully!");
                    location.reload();
                } else {
                    alert(response.message);
                }
            },

            error: function (xhr) {
                alert(xhr.responseJSON?.message || "Failed to save practice.");
            }
        });
    });

    // DELETE MATCH

    $(".profile-tab-content").on("click", ".delete-match", function () {

        const id = $(this).attr("data-id");
        const uname = $("#matchForm input[name='uname']").val();

        if (!confirm("Are you sure you want to delete this match?")) {
            return;
        }

        $.ajax({
            url: "/statistics/delete-match",
            type: "POST",
            data: {
                id: id,
                uname: uname
            },

            success: function (response) {
                if (response.success) {
                    alert("Match deleted successfully!");
                    location.reload();
                } else {
                    alert(response.message);
                }
            },

            error: function (xhr) {
                alert(xhr.responseJSON?.message || "Failed to delete match.");
            }
        });
    });

    // DELETE PRACTICE

    $(".profile-tab-content").on("click", ".delete-practice", function () {

        const id = $(this).attr("data-id");
        const uname = $("#practiceForm input[name='uname']").val();

        if (!confirm("Are you sure you want to delete this practice record?")) {
            return;
        }

        $.ajax({
            url: "/statistics/delete-practice",
            type: "POST",
            data: {
                id: id,
                uname: uname
            },

            success: function (response) {
                if (response.success) {
                    alert("Practice deleted successfully!");
                    location.reload();
                } else {
                    alert(response.message);
                }
            },

            error: function (xhr) {
                alert(xhr.responseJSON?.message || "Failed to delete practice.");
            }
        });
    });

    $("#toggleEditCommBtn").click(function() {
        $(".edit-community-form").slidetoggle();
    });

});

// dis when adding fren

$(document).on("click", ".connect-btn", function() {
    const button = $(this);
    const targetUname = button.attr("data-uname");
    const urlParams = new URLSearchParams(window.location.search);
    const currentUname = urlParams.get("uname");

    $.ajax({
        url: `/connect?uname=${currentUname}`,
        type: "POST",
        data: { targetUname: targetUname },
        success: function(res) {
            if (res.success) {
                button.text("Following")
                      .removeClass("btn-primary connect-btn")
                      .addClass("btn-secondary")
                      .prop("disabled", true);
            }
        },
        error: function() {
            alert("Failed to send friend request.");
        }
    });
});


$(document).on("click", ".accept-btn", function() {
    const button = $(this);
    const requesterUname = button.attr("data-uname");
    const urlParams = new URLSearchParams(window.location.search);
    const currentUname = urlParams.get("uname");
    $.ajax({
        url: `/accept-request?uname=${currentUname}`,
        type: "POST",
        data: { requesterUname: requesterUname },
        success: function(res) {
            if (res.success) {
                location.reload();
            }
        },
        error: function() {
            alert("Failed to accept friend request.");
        }
    });


});

$(document).on("click", ".profile-btn", function() {
    const button = $(this);
    const viewProfileUname = button.attr("data-uname");
    
});

    
$(document).on("submit", "#chatForm", function(e) {
    e.preventDefault();
    
    const input = $('#messageInput');
    const content = input.val().trim();
    const targetUname = $(this).attr('data-target');
    const urlParams = new URLSearchParams(window.location.search);
    const currentUname = urlParams.get('uname');

    if (content === "") {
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
    const messageText = $("<p>").text(content);
    const messageTime = $("<span>").addClass("msg-timestamp").text(timestamp);
    
    //le edit button
    const editButton = $("<button>").addClass("edit-btn").text("Edit").attr("type", "button");

    //le delete button
    const deleteButton = $("<button>").addClass("delete-btn").text("Delete").attr("type", "button");
    
    //put em together
    messageBubble.append(messageText, messageTime, editButton, deleteButton);
    messageRow.append(messageBubble);

    const chatContainer = $(".chat-messages-scroll");
    chatContainer.append(messageRow);
    
    if (chatContainer.length) {
        chatContainer[0].scrollTop = chatContainer[0].scrollHeight;
    }
    
    //change preview sa html
    $(".messages-item.active .messages-preview").text(content);

    input.val("");
    
    $.ajax({
        url: `/messages/send?uname=${currentUname}`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            targetUname: targetUname,
            content: content
        }),
        success: function(res) {
            if (res.success) {
                location.reload();
            }
        },
        error: function() {
            alert('Failed to send message.');
        }
    });
});
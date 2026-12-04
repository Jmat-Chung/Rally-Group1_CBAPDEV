$(document).ready(function() {




    // Keep Logged in user between pages
    const pageParams = new URLSearchParams(window.location.search);
    const urlUname = pageParams.get("uname");
    const urlFname = pageParams.get("fName");
    const urlLname = pageParams.get("lName");

    let currentUser = JSON.parse(localStorage.getItem("rallyUser") || "null");

    // Pop-up notification
    function showNotif(message, type = "info") {
        const notif = $("<div>")
            .addClass("rally-notif " + type)
            .text(message);

        $("body").append(notif);

        setTimeout(function () {
            notif.addClass("show");
        }, 10);

        setTimeout(function () {
            notif.removeClass("show");

            setTimeout(function () {
                notif.remove();
            }, 300);
        }, 3000);
    }

    // Shows a pop-up confirmation box instead of alert box
    function showConfirm(message, title = "Are you sure?") {
        return new Promise(function (resolve) {

            // Remove any existing confirmation modal
            $(".rally-confirm-modal").remove();

            const modal = $(`
            <div class="rally-confirm-modal">
                <div class="rally-confirm-box">
                    <h3>${title}</h3>
                    <p>${message}</p>

                    <div class="rally-confirm-actions">
                        <button type="button" class="rally-confirm-cancel">
                            Cancel
                        </button>

                        <button type="button" class="rally-confirm-yes">
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        `);

            $("body").append(modal);

            function closeModal(result) {
                modal.remove();
                resolve(result);
            }

            modal.find(".rally-confirm-cancel").on("click", function () {
                closeModal(false);
            });

            modal.find(".rally-confirm-yes").on("click", function () {
                closeModal(true);
            });

            modal.on("click", function (event) {
                if (event.target === this) {
                    closeModal(false);
                }
            });

            $(document).one("keydown.confirmModal", function (event) {
                if (event.key === "Escape") {
                    closeModal(false);
                }
            });
        });
    }

    function showDeleteConfirm(callback, confirmText = "Delete") {
        $(".rally-confirm-modal").remove();

        const modal = $(`
        <div class="rally-confirm-modal">
            <div class="rally-confirm-box">
                <h3>Are you sure you want to delete?</h3>

                <div class="rally-confirm-actions">
                    <button type="button" class="rally-confirm-cancel">Cancel</button>
                    <button type="button" class="rally-confirm-yes">${confirmText}</button>
                </div>
            </div>
        </div>
    `);

        $("body").append(modal);

        function closeModal(result) {
            modal.remove();
            callback(result);
        }

        modal.find(".rally-confirm-cancel").on("click", function() {
            closeModal(null);
        });

        modal.find(".rally-confirm-yes").on("click", function() {
            closeModal(true);
        });

        modal.on("click", function(event) {
            if (event.target === this) {
                closeModal(null);
            }
        });

        $(document).one("keydown.confirmModal", function(event) {
            if (event.key === "Escape") {
                closeModal(null);
            }
        });
    }

    function showEditModal(currentText, callback) {
        $(".rally-edit-modal").remove();

        const modal = $(`
        <div class="rally-edit-modal">
            <div class="rally-confirm-box">
                <h3>Edit Message</h3>
                <textarea class="rally-edit-input"></textarea>

                <div class="rally-confirm-actions">
                    <button type="button" class="rally-edit-cancel">Cancel</button>
                    <button type="button" class="rally-edit-save">Save Changes</button>
                </div>
            </div>
        </div>
    `);

        $("body").append(modal);

        modal.find(".rally-edit-input").val(currentText).focus();

        function closeModal(result) {
            modal.remove();
            callback(result);
        }

        modal.find(".rally-edit-cancel").on("click", function() {
            closeModal(null);
        });

        modal.find(".rally-edit-save").on("click", function() {
            const editedText = modal.find(".rally-edit-input").val().trim();

            if (editedText === "") {
                showNotif("Message cannot be empty.", "error");
                return;
            }

            closeModal(editedText);
        });

        modal.on("click", function(event) {
            if (event.target === this) closeModal(null);
        });

        $(document).one("keydown.editModal", function(event) {
            if (event.key === "Escape") closeModal(null);
        });
    }


    // Save to localStorage right after login (/success?fName=...&lName=...&uname=...)
    if (urlUname && (urlFname || !currentUser)) {
        currentUser = {
            uname: urlUname,
            fName: urlFname || (currentUser && currentUser.fName) || "",
            lName: urlLname || (currentUser && currentUser.lName) || ""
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

        
        if (currentUser.fName) {
            $(".sidebar-profile div p:first-child").text(currentUser.fName + " " + currentUser.lName);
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

    // Delete profile picture
    $("#deletePfpBtn").on("click", function () {

        if (!currentUser || !currentUser.uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        const defaultPfp = "/img/pfps/defaultpfp.jpg";

        $.post("/delete-pfp", { uname: currentUser.uname }, function (data, status) {
            if (status == "success" && data.success) {
                currentUser.pfp = defaultPfp;
                localStorage.setItem("rallyUser", JSON.stringify(currentUser));

                $(".header-buttons img[alt='Profile'], .sidebar-profile img, .post-input img, .profile-picture")
                    .attr("src", defaultPfp);

                showNotif("Profile picture deleted!", "success");
            } else {
                showNotif(data.message || "Failed to delete profile picture.", "error");
            }
        });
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

                $.post("/update-pfp", { uname: currentUser.uname, pfp: compressedPfp }, function (data, status) {
                    if (status == "success" && data.success) {
                        currentUser.pfp = data.pfp;
                        localStorage.setItem("rallyUser", JSON.stringify(currentUser));
                        $(".header-buttons img[alt='Profile'], .sidebar-profile img, .post-input img, .profile-picture")
                            .attr("src", data.pfp);
                        showNotif("Profile picture updated!", "success");
                    } else {
                        showNotif("Failed to update profile picture.", "error");
                    }
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Trigger hidden file input when "Change Banner" is clicked
    $("#changeCoverBtn").on("click", function () {
        $("#coverInput").click();
    });

    // Delete profile banner immediately using $.post()
    $("#deleteCoverBtn").on("click", function () {
        const uname = getActiveUname();

        if (!uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        const defaultCover = "/img/cover.jpg";

        $.post("/delete-cover", { uname: uname }, function (data, status) {
            if (status === "success" && data.success) {
                if (currentUser) {
                    currentUser.coverPhoto = defaultCover;
                    localStorage.setItem("rallyUser", JSON.stringify(currentUser));
                }

                if (!window.location.pathname.startsWith("/profile/view")) {
                    $(".cover-photo img").attr("src", defaultCover);
                }

                showNotif("Profile banner deleted!", "success");
            } else {
                showNotif("Failed to delete profile banner.", "error");
            }
        });
    });

    // Resize banner on a canvas and save using $.post()
    $("#coverInput").on("change", function () {
        const file = this.files[0];
        const uname = getActiveUname();
        if (!file || !uname) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const maxWidth = 1200;
                const maxHeight = 400;
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                canvas.getContext("2d").drawImage(img, 0, 0, width, height);

                const compressedCover = canvas.toDataURL("image/jpeg", 0.8);

                $.post("/update-cover", { uname: uname, coverPhoto: compressedCover }, function (data, status) {
                    if (status === "success" && data.success) {
                        if (currentUser) {
                            currentUser.coverPhoto = data.coverPhoto;
                            localStorage.setItem("rallyUser", JSON.stringify(currentUser));
                        }
                        if (!window.location.pathname.startsWith("/profile/view")) {
                            $(".cover-photo img").attr("src", data.coverPhoto);
                        }
                        showNotif("Profile banner updated!", "success");
                    } else {
                        showNotif("Failed to update profile banner.", "error");
                    }
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
        $(this).val("");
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

        const uname = new URLSearchParams(window.location.search).get("uname") || currentUser.uname;

        if (!messageID) { //le error handling
            showNotif("MessageID is missing.", "error");
            return;
        }

        showEditModal(messageText, function(editedMessage) {

            if (editedMessage === null) {
                return;
            }

            $.post(
                "/messages/" + encodeURIComponent(messageID) + "?uname=" + encodeURIComponent(uname || ""),
                { content: editedMessage.trim() },
                function (data, status) {
                    if (status == "success" && data.success) {
                        messageRow.find(".message-bubble p").first().text(editedMessage);
                        showNotif("Message edited successfully!", "success");
                    } else {
                        showNotif(data.message || "Failed to edit message.", "error");
                    }
                }
            );
        });
    });

    //delete msg  
    $(".chat-messages-scroll").on("click", ".delete-btn", async function() {
        //$(this).closest(".message-row").remove(); //remove msg bubble

        const messageRow = $(this).closest(".message-row"); //look for last msg
        const messageID = messageRow.attr("data-message-id");
        //const latestMessage = lastRow.find("p").text();

        //$(".messages-item.active .messages-preview").text(latestMessage);

        if (!messageID) {
            showNotif("MessageID is missing.", "error");
            return;
           }

        const confirmed = await showConfirm(
            "Are you sure you want to delete this message?",
            "Delete Message"
        );

        if (!confirmed) return;

        const uname = new URLSearchParams(window.location.search).get("uname");

        $.post(
            "/messages/delete/" + encodeURIComponent(messageID) + "?uname=" + encodeURIComponent(uname || ""),
            {},
            function (data, status) {
                if (status == "success" && data.success) {
                    location.reload();
                } else {
                    showNotif(data.message || "Failed to delete message.", "error");
                }
            }
        );
    });

    $("#login-form").on("click", "#login-btn", function (event) {
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();

        if (email === "" || password === "") {
            event.preventDefault();
            showNotif("Please fill in all fields.", "error");
            return;
        }
    });

    $("#password-form").on("click", "#reset-pw-btn", function (event) {
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();
        const cpassword = $("#cpassword").val().trim();

        if (email === "" || password === "" || cpassword === "") {
            event.preventDefault();
            showNotif("Please fill in all fields.", "error");
            return;
        } else if (password !== cpassword) {
            event.preventDefault();
            showNotif("Passwords do not match.", "error");
            return;
        }
    });

    $("#reg-form").on("click", "#reg-btn", function (event) {
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();
        const cpassword = $("#cpassword").val().trim();
        const fName = $("#fName").val().trim();
        const lName = $("#lName").val().trim();
        const birthday = $("#birthday").val().trim();
        const username = $("#username").val().trim();

        if (email === "" || password === "" || cpassword === "" || fName === "" || lName === "" || birthday === "" || username === "") {
            event.preventDefault();
            showNotif("Please fill in all fields.", "error");
            return;
        } else if (password !== cpassword) {
            event.preventDefault();
            showNotif("Passwords do not match.", "error");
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
    $("#confirmDeleteBtn").click(function () {

        if ($("#deleteConfirmInput").val().trim() !== "CONFIRM") {
            return;
        }

        const uname = new URLSearchParams(window.location.search).get("uname") || (currentUser && currentUser.uname);
        if (!uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        const deleteBtn = $(this);
        deleteBtn.prop("disabled", true).text("Deleting...");

        $.post("/settings/delete-account?uname=" + encodeURIComponent(uname), { uname: uname }, function (data, status) {
            if (status == "success" && data.success) {
                localStorage.removeItem("rallyUser");
                showNotif("Your account has been permanently deleted.", "success");
                window.location.href = "/register";
            } else {
                showNotif(data.message || "Failed to delete account.", "error");
                deleteBtn.prop("disabled", false).text("Delete Account");
            }
        });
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
            showNotif("Link copied to clipboard.", "success");

        } catch (error) {
            showNotif("Unable to copy link. Please copy it manually.", "error");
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

    // Open Court Details Modal in Search page
    $(document).on("click", ".view-court-btn", function () {
        const $btn = $(this);
        $("#courtModalName").text($btn.attr("data-name") || "");
        $("#courtModalBadge").text($btn.attr("data-badge") || "");
        $("#courtModalAddress").text($btn.attr("data-address") || "");
        $("#courtModalImg").attr("src", $btn.attr("data-image") || "");
        $("#courtModal").css("display", "flex");
    });
    
    function pauseModalVideos($modal) {
        $modal.find("video").each(function () {
            this.pause();
        });
    }

    function updateLessonCardUI(lessonKey, maxChapter, percent, completedCount) {
        const $card = $(`.curriculum-card[data-lesson="${lessonKey}"]`);
        if (!$card.length) return;

        $card.attr("data-max-chapter", maxChapter);
        $card.find(".progress-text-highlight").text(percent + "% Completed");
        $card.find(".curriculum-progress-fill").css("width", percent + "%");

        const $badge = $card.find(".status-badge");
        const $btn = $card.find(".open-modal-btn");

        if (percent === 100) {
            $badge.removeClass("progress-badge").addClass("completed-badge").text("✓ COMPLETED");
            $btn.removeClass("outline-card-btn").addClass("secondary-card-btn").text("▶ Review Lesson");
        } else if (percent > 0) {
            $badge.removeClass("completed-badge").addClass("progress-badge").text("IN PROGRESS");
            $btn.removeClass("secondary-card-btn").addClass("outline-card-btn").text("▶ Continue Lesson");
        }

        if (typeof completedCount === "number") {
            $("#overallMasteryCount").text(completedCount);
        }
    }

    function recordLessonChapterProgress(lessonKey, chapterNum) {
        const uname = getActiveUname();
        const $card = $(`.curriculum-card[data-lesson="${lessonKey}"]`);
        const currentMax = Number($card.attr("data-max-chapter")) || 0;

        // Only send update if this chapter exceeds the highest chapter already reached
        if (chapterNum <= currentMax) return;

        // Optimistically update UI right away
        const optimisticPercent = chapterNum * 25;
        updateLessonCardUI(lessonKey, chapterNum, optimisticPercent);

        if (!uname) return;

        $.post("/lessons/progress", { uname: uname, lessonKey: lessonKey, chapter: chapterNum }, function (data, status) {
            if (status == "success" && data.success) {
                updateLessonCardUI(data.lessonKey, data.maxChapter, data.percent, data.completedCount);
            }
        });
    }

    function renderLessonChapter($modal, chapterNum) {
        const totalChapters = 4;
        const safeChapter = Math.min(totalChapters, Math.max(1, chapterNum));
        const lessonKey = $modal.attr("data-lesson");

        pauseModalVideos($modal);

        $modal.attr("data-current-chapter", safeChapter);
        $modal.find(".lesson-chapter-indicator").text(`CHAPTER ${safeChapter} OF ${totalChapters}`);

        // Swap visible chapter pane
        $modal.find(".lesson-chapter-pane").hide();
        $modal.find(`.lesson-chapter-pane[data-chapter="${safeChapter}"]`).fadeIn(150);

        // Update Previous / Next button states
        const $prevBtn = $modal.find(".prev-chapter-btn");
        const $nextBtn = $modal.find(".next-chapter-btn");

        $prevBtn.prop("disabled", safeChapter === 1);

        if (safeChapter === totalChapters) {
            $nextBtn.text("Finish Lesson ✓");
        } else {
            $nextBtn.text("Next Chapter →");
        }

        // Count progress if opening this chapter for the first time
        if (lessonKey) {
            recordLessonChapterProgress(lessonKey, safeChapter);
        }
    }

    // When opening a lesson modal, initialize at Chapter 1
    $(document).on("click", ".open-modal-btn[data-lesson]", function () {
        const targetSelector = $(this).attr("data-target");
        const $modal = $(targetSelector);
        if ($modal.length) {
            renderLessonChapter($modal, 1);
        }
    });

    // Previous Chapter button
    $(document).on("click", ".prev-chapter-btn", function () {
        const $modal = $(this).closest(".lesson-chapter-modal");
        const currentChapter = Number($modal.attr("data-current-chapter")) || 1;
        if (currentChapter > 1) {
            renderLessonChapter($modal, currentChapter - 1);
        }
    });

    // Next Chapter / Finish Lesson button
    $(document).on("click", ".next-chapter-btn", function () {
        const $modal = $(this).closest(".lesson-chapter-modal");
        const currentChapter = Number($modal.attr("data-current-chapter")) || 1;
        if (currentChapter < 4) {
            renderLessonChapter($modal, currentChapter + 1);
        } else {
            pauseModalVideos($modal);
            $modal.hide();
        }
    });

    // Also pause videos if user closes modal via X or clicking outside overlay
    $(document).on("click", ".lesson-chapter-modal .share-close", function () {
        pauseModalVideos($(this).closest(".lesson-chapter-modal"));
    });
    $(document).on("click", ".lesson-chapter-modal", function (event) {
        if (event.target === this) {
            pauseModalVideos($(this));
        }
    });

    $("#msgViewProfile").click(function () {
        const u = currentUser ? "?uname=" + currentUser.uname : "";
        window.location.href = "/profile" + u;
    });

    const tabs = $(".search-filters button");
    const sections = $(".search-results-main > .search-section").not(".followers-section");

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
    
    //player rating filter
    function filterPlayers() {
        const level = $("#ratingFilter").val();

        $(".player-card").each(function () {
            const rating = parseFloat($(this).attr("data-rating"));

            let show = false;

            if (level === "all") {
                show = true;
            } else if (level === "beginner") {
                show = rating >= 1.0 && rating <= 2.5;
            } else if (level === "intermediate") {
                show = rating >= 3.0 && rating <= 3.5;
            } else if (level === "advanced") {
                show = rating >= 4.0;
            } else if (level === "unrated") {
                show = isNaN(rating);
            }

            $(this).toggle(show);
        });
    }

    $("#ratingFilter").on("change", filterPlayers);

    // Court location filter
    function filterCourts() {
        const location = $("#locationFilter").val();
        const type = $("#courtTypeFilter").val();

        $(".court-card").each(function () {
            const courtLocation = $(this).attr("data-location");
            const courtType = $(this).attr("data-type");

            const matchLocation =
                location === "all" || location === courtLocation;

            const matchType =
                type === "all" || type === courtType;

            $(this).toggle(matchLocation && matchType);
        });
    }

    $("#locationFilter, #courtTypeFilter").on("change", filterCourts);

    // Helper to convert File to Base64 Data URL
    function fileToDataURL(file) {
        return new Promise((resolve, reject) => {
            if (!file) return resolve(null);
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = err => reject(err);
            reader.readAsDataURL(file);
        });
    }

    function getActiveUname(fallbackBtn) {
        return (
            (fallbackBtn && $(fallbackBtn).attr("data-uname")) ||
            new URLSearchParams(window.location.search).get("uname") ||
            (currentUser && currentUser.uname) ||
            ""
        );
    }

    // CREATE POST FUNCTIONALITY
    let selectedPhoto = null;
    let selectedVideo = null;
    let previewUrls = [];

    $("#addPhotoBtn").on("click", function () {
        $("#postPhotoFile").click();
    });

    $("#addVideoBtn").on("click", function () {
        $("#postVideoFile").click();
    });

    $("#postPhotoFile").on("change", function () {
        selectedPhoto = this.files[0] || null;
        showPostPreview();
    });

    $("#postVideoFile").on("change", function () {
        selectedVideo = this.files[0] || null;
        showPostPreview();
    });

    function showPostPreview() {
        previewUrls.forEach(url => URL.revokeObjectURL(url));
        previewUrls = [];

        const preview = $("#postPreview");
        preview.empty();

        if (selectedPhoto) {
            const photoURL = URL.createObjectURL(selectedPhoto);
            previewUrls.push(photoURL);

            const wrapper = $("<div>").addClass("preview-media-wrapper");
            const image = $("<img>").attr("src", photoURL).attr("alt", "Photo preview").addClass("preview-media-item");
            const removeButton = $("<button>").attr("type", "button").addClass("remove-media-btn").text("Remove Photo").on("click", function () {
                selectedPhoto = null;
                $("#postPhotoFile").val("");
                showPostPreview();
            });
            wrapper.append(image, removeButton);
            preview.append(wrapper);
        }

        if (selectedVideo) {
            const videoURL = URL.createObjectURL(selectedVideo);
            previewUrls.push(videoURL);

            const wrapper = $("<div>").addClass("preview-media-wrapper");
            const video = $("<video>").attr("src", videoURL).prop("controls", true).addClass("preview-media-item");
            const removeButton = $("<button>").attr("type", "button").addClass("remove-media-btn").text("Remove Video").on("click", function () {
                selectedVideo = null;
                $("#postVideoFile").val("");
                showPostPreview();
            });
            wrapper.append(video, removeButton);
            preview.append(wrapper);
        }
    }

    async function submitPost(triggerBtn) {
        const uname = getActiveUname(triggerBtn);
        const postTitle = $("#postTitle").val().trim();
        const postCaption = $("#postContent").val().trim();
        const communityID = $(".post-create").attr("data-community-id") || null;

        if (!uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        if (!postTitle && !postCaption && !selectedPhoto && !selectedVideo) {
            showNotif("Please write something or attach a photo/video.", "error");
            return;
        }

        try {
            const photoData = await fileToDataURL(selectedPhoto);
            const videoData = await fileToDataURL(selectedVideo);

            $.post(
                "/index",
                {
                    uname: uname,
                    communityID: communityID || "",
                    postTitle: postTitle,
                    postCaption: postCaption,
                    photoData: photoData || "",
                    videoData: videoData || ""
                },
                function (data, status) {
                    if (status == "success" && data.success) {
                        showNotif("Post created successfully!", "success");
                        location.reload();
                    } else {
                        showNotif(data.message || "Failed to create post.", "error");
                    }
                }
            );
        } catch (err) {
            console.error(err);
            showNotif("Error reading selected media file.", "error");
        }
    }

    async function submitDraft(triggerBtn) {
        const uname = getActiveUname(triggerBtn);
        const postTitle = $("#postTitle").val().trim();
        const postCaption = $("#postContent").val().trim();
        const communityID = $(".post-create").attr("data-community-id") || null;

        if (!uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        if (!postTitle && !postCaption && !selectedPhoto && !selectedVideo) {
            showNotif("Please write something or attach a photo/video.", "error");
            return;
        }

        try {
            const photoData = await fileToDataURL(selectedPhoto);
            const videoData = await fileToDataURL(selectedVideo);

            $.post(
                "/index",
                {
                    uname: uname,
                    communityID: communityID || "",
                    postTitle: postTitle,
                    postCaption: postCaption,
                    photoData: photoData || "",
                    videoData: videoData || "",
                    isDraft: true
                },
                function (data, status) {
                    if (status === "success" && data.success) {
                        showNotif("Draft saved successfully!", "success");
                        location.reload();
                    } else {
                        showNotif(data.message || "Failed to save draft.", "error");
                    }
                }
            );
        } catch (err) {
            console.error(err);
            showNotif("Error reading selected media file.", "error");
        }
    }

    $("#postRallyBtn").on("click", function() {
        submitPost(this);
    });

    $("#saveDraftBtn").on("click", function () {
        submitDraft(this);
    });

    // LOAD DRAFTS ON THE PROFILE PAGE
    function loadDrafts() {
        const container = $("#draftsContainer");
        const uname = container.attr("data-uname");

        if (!uname) {
            container.html("<p>Unable to identify user.</p>");
            return;
        }

        container.html("<p>Loading drafts...</p>");

        $.get("/posts/drafts", { uname: uname }, function (data) {
            container.empty();

            if (!Array.isArray(data) || data.length === 0) {
                container.html("<p class='no-posts'>You have no saved drafts.</p>");
                return;
            }

            data.forEach(function (draft) {
                const post = $("<article>")
                    .addClass("post post-card")
                    .attr("data-post-id", draft.postID)
                    .attr("data-photo", draft.photo || "")
                    .attr("data-video", draft.video || "");

                const author = $("<div>").addClass("post-author");
                const header = $("<div>").addClass("post-header");

                header.append(
                    $("<img>")
                        .attr("src", currentUser && currentUser.pfp ? currentUser.pfp : "/img/pfps/defaultpfp.jpg")
                        .attr("alt", "Profile")
                        .addClass("post-author-img")
                );

                const authorInfo = $("<div>");
                authorInfo.append(
                    $("<h4>").text(
                        (currentUser ? currentUser.fName + " " + currentUser.lName : uname)
                    ),
                    $("<p>").text("Saved as draft")
                );

                header.append(authorInfo);
                author.append(header);

                const controls = $("<div>").addClass("post-controls");

                controls.append(
                    $("<button>")
                        .attr("type", "button")
                        .addClass("edit-post-btn")
                        .text("Edit"),
                    $("<button>")
                        .attr("type", "button")
                        .addClass("publish-draft-btn")
                        .text("Publish"),
                    $("<button>")
                        .attr("type", "button")
                        .addClass("delete-post-btn")
                        .text("Delete")
                );

                author.append(controls);
                post.append(author);

                if (draft.postTitle) {
                    post.append(
                        $("<h4>").addClass("post-title").text(draft.postTitle)
                    );
                } else {
                    post.append(
                        $("<h4>").addClass("post-title").hide()
                    );
                }

                if (draft.postCaption) {
                    post.append(
                        $("<p>").addClass("post-content post-description").text(draft.postCaption)
                    );
                } else {
                    post.append(
                        $("<p>").addClass("post-description").hide()
                    );
                }

                const media = $("<div>").addClass("post-media-container");

                if (draft.photo) {
                    media.append(
                        $("<img>")
                            .attr("src", draft.photo)
                            .attr("alt", "Post photo")
                            .addClass("post-media-img")
                    );
                }

                if (draft.video) {
                    media.append(
                        $("<video>")
                            .attr("src", draft.video)
                            .prop("controls", true)
                            .addClass("post-media-video")
                    );
                }

                post.append(media);
                container.append(post);
            });
        }).fail(function () {
            container.html("<p>Failed to load drafts. Please try again.</p>");
        });
    }



    // DELETE POST
    $(document).on("click", ".delete-post-btn", function() {
        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");
        const uname = getActiveUname();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/index/delete/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(uname), {}, function (data, status) {
                if (status == "success" && data.success) {
                    showNotif("Post deleted successfully.", "success");
                    location.reload();
                } else {
                    showNotif(data.message || "Failed to delete post.", "error");
                }
            });
        });
    });

    // EDIT POST (Update title, caption, add/replace media, or remove media/title)
    $(document).on("click", ".edit-post-btn", function () {
        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");
        const uname = getActiveUname();

        if (post.find(".edit-post-box").length > 0) return;

        const titleEl = post.find(".post-title").first();
        const descEl = post.find(".post-description").first();
        const mediaContainer = post.find(".post-media-container").first();

        const originalTitle = titleEl.text().trim();
        const originalCaption = descEl.text().trim();
        const hasPhoto = Boolean(post.attr("data-photo"));
        const hasVideo = Boolean(post.attr("data-video"));

        let removePhotoFlag = false;
        let removeVideoFlag = false;
        let newPhotoFile = null;
        let newVideoFile = null;

        const editBox = $("<div>").addClass("edit-post-box").css({ marginTop: "10px", padding: "10px", border: "1px solid #cbd5e1", borderRadius: "8px" });
        const titleInput = $("<input>").attr({ type: "text", placeholder: "Post title (leave blank to remove)" }).addClass("edit-post-title").val(originalTitle).css({ width: "100%", marginBottom: "8px" });
        const editTextarea = $("<textarea>").attr({ placeholder: "Post caption..." }).addClass("edit-post-textarea").val(originalCaption).css({ width: "100%", marginBottom: "8px" });

        const mediaControls = $("<div>").addClass("post-actions edit-media-actions").css({ display: "flex", justifyContent: "flex-start" , flexWrap: "wrap", gap: "8px", marginBottom: "10px" });
        const photoInput = $("<input>").attr({ type: "file", accept: "image/*", hidden: true });
        const videoInput = $("<input>").attr({ type: "file", accept: "video/*", hidden: true });
        const mediaStatus = $("<p>").css({ fontSize: "12px", color: "#475569", width: "100%" });

        const addOrReplacePhotoBtn = $("<button>").attr("type", "button").text(hasPhoto ? "Replace Photo" : "Add Photo").on("click", () => photoInput.click());
        const addOrReplaceVideoBtn = $("<button>").attr("type", "button").text(hasVideo ? "Replace Video" : "Add Video").on("click", () => videoInput.click());

        photoInput.on("change", function () {
            newPhotoFile = this.files[0] || null;
            if (newPhotoFile) {
                removePhotoFlag = false;
                mediaStatus.text("New photo selected: " + newPhotoFile.name);
            }
        });

        videoInput.on("change", function () {
            newVideoFile = this.files[0] || null;
            if (newVideoFile) {
                removeVideoFlag = false;
                mediaStatus.text("New video selected: " + newVideoFile.name);
            }
        });

        mediaControls.append(photoInput, videoInput, addOrReplacePhotoBtn, addOrReplaceVideoBtn);

        if (hasPhoto) {
            const remPhotoBtn = $("<button>").attr("type", "button").text("Remove Photo").on("click", function () {
                removePhotoFlag = true;
                newPhotoFile = null;
                mediaStatus.text("Existing photo will be removed on save.");
            });
            mediaControls.append(remPhotoBtn);
        }

        if (hasVideo) {
            const remVideoBtn = $("<button>").attr("type", "button").text("Remove Video").on("click", function () {
                removeVideoFlag = true;
                newVideoFile = null;
                mediaStatus.text("Existing video will be removed on save.");
            });
            mediaControls.append(remVideoBtn);
        }

        mediaControls.append(mediaStatus);

        const saveBtn = $("<button>").attr("type", "button").addClass("save-post-btn").text("Save");
        const cancelBtn = $("<button>").attr("type", "button").addClass("cancel-post-btn").text("Cancel");
        const editActions = $("<div>").addClass("edit-post-actions").css({ display: "flex", gap: "8px" }).append(saveBtn, cancelBtn);

        titleEl.hide();
        descEl.hide();
        mediaContainer.hide();

        editBox.append(titleInput, editTextarea, mediaControls, editActions);
        mediaContainer.after(editBox);

        saveBtn.on("click", async function () {
            const updatedTitle = titleInput.val().trim();
            const updatedCaption = editTextarea.val().trim();

            saveBtn.prop("disabled", true);

            try {
                const photoData = await fileToDataURL(newPhotoFile);
                const videoData = await fileToDataURL(newVideoFile);

                $.post(
                    "/index/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(uname),
                    {
                        postTitle: updatedTitle,
                        postCaption: updatedCaption,
                        photoData: photoData || "",
                        videoData: videoData || "",
                        removePhoto: removePhotoFlag,
                        removeVideo: removeVideoFlag
                    },
                    function (data, status) {
                        if (status == "success" && data.success) {
                            showNotif("Post updated successfully!", "success");
                            location.reload();
                        } else {
                            showNotif(data.message || "Failed to update post.", "error");
                            saveBtn.prop("disabled", false);
                        }
                    }
                );
            } catch (err) {
                showNotif("Failed to process media file.", "error");
                saveBtn.prop("disabled", false);
            }
        });

        cancelBtn.on("click", function () {
            if (originalTitle) titleEl.show();
            descEl.show();
            mediaContainer.show();
            editBox.remove();
        });
    });

    // PUBLISH A SAVED DRAFT
    $(document).on("click", ".publish-draft-btn", function () {
        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");
        const uname = getActiveUname();

        if (!postID || !uname) {
            showNotif("Unable to publish this draft.", "error");
            return;
        }

        showConfirm(
            "Are you sure you want to publish this draft?",
            "Publish Draft"
        ).then(function (confirmed) {
            if (!confirmed) {
                return;
            }

            $.post(
                "/index/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(uname),
                { publishDraft: true },
                function (data) {
                    if (data.success) {
                        showNotif("Draft published successfully!", "success");
                        location.reload();
                    } else {
                        showNotif(data.message || "Failed to publish draft.", "error");
                    }
                }
            ).fail(function () {
                showNotif("Failed to publish draft. Please try again.", "error");
            });
        });
    });

    // RESTORE SOFT-DELETED POST
    $(document).on("click", ".restore-post-btn", function () {
        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");
        const uname = getActiveUname();

        if (!postID || !uname) {
            showNotif("Unable to restore this post.", "error");
            return;
        }

        showConfirm(
            "Restore this post back to your feed or drafts?",
            "Restore Post"
        ).then(function (confirmed) {
            if (!confirmed) return;

            $.post(
                "/index/" + encodeURIComponent(postID) + "/restore?uname=" + encodeURIComponent(uname),
                {},
                function (data, status) {
                    if (status == "success" && data.success) {
                        showNotif("Post restored successfully!", "success");
                        location.reload();
                    } else {
                        showNotif(data.message || "Failed to restore post.", "error");
                    }
                }
            );
        });
    });

    // PERMANENTLY DELETE POST
    $(document).on("click", ".perm-delete-post-btn", function () {
        const post = $(this).closest(".post");
        const postID = post.attr("data-post-id");
        const uname = getActiveUname();

        if (!postID || !uname) {
            showNotif("Unable to delete this post.", "error");
            return;
        }

        showDeleteConfirm(function (confirmed) {
            if (!confirmed) return;

            $.post(
                "/index/delete/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(uname) + "&permanent=true",
                {},
                function (data, status) {
                    if (status == "success" && data.success) {
                        showNotif("Post permanently deleted.", "success");
                        location.reload();
                    } else {
                        showNotif(data.message || "Failed to delete post.", "error");
                    }
                }
            );
        }, "Delete Permanently");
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

        $.post("/statistics/match", $(this).serialize(), function (data, status) {
            if (status == "success" && data.success) {
                showNotif("Match recorded successfully!", "success");
                location.reload();
            } else {
                showNotif(data.message || "Failed to save match.", "error");
            }
        });
    });

    // SAVE PRACTICE

    $("#practiceForm").on("submit", function (event) {
        event.preventDefault();

        $.post("/statistics/practice", $(this).serialize(), function (data, status) {
            if (status == "success" && data.success) {
                showNotif("Practice recorded successfully!", "success");
                location.reload();
            } else {
                showNotif(data.message || "Failed to save practice.", "error");
            }
        });
    });

    // DELETE MATCH

    $(".profile-tab-content").on("click", ".delete-match", function () {

        const id = $(this).attr("data-id");
        const uname = $("#matchForm input[name='uname']").val();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/statistics/delete-match", { id: id, uname: uname }, function (data, status) {
                if (status == "success" && data.success) {
                    showNotif("Match deleted successfully!", "success");
                    location.reload();
                } else {
                    showNotif(data.message || "Failed to delete match.", "error");
                }
            });
        });
    });

    // DELETE PRACTICE

    $(".profile-tab-content").on("click", ".delete-practice", function () {

        const id = $(this).attr("data-id");
        const uname = $("#practiceForm input[name='uname']").val();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/statistics/delete-practice", { id: id, uname: uname }, function (data, status) {
                if (status == "success" && data.success) {
                    showNotif("Practice deleted successfully!", "success");
                    location.reload();
                } else {
                    showNotif(data.message || "Failed to delete practice.", "error");
                }
            });
        });
    });

    // Fix typo (.slideToggle instead of .slidetoggle) for Admin Edit Details
    $(document).on("click", "#toggleEditCommBtn", function () {
        $("#editCommForm").slideToggle();
    });

    // Change Community Picture (Admin only)
    $(document).on("click", "#changeCommPfpBtn", function () {
        $("#commPfpInput").click();
    });


    // Set progress bar widths for both Home (.progress) and Lessons (.curriculum-progress-fill)
    $(".curriculum-progress-fill, .progress[data-progress]").each(function () {
        const rawProgress = ($(this).attr("data-progress") || "0").toString().replace("%", "").trim();
        const numericProgress = Math.min(100, Math.max(0, parseFloat(rawProgress) || 0));
        $(this).css("width", numericProgress + "%");
    });


    $(document).on("change", "#commPfpInput", function () {
        const file = this.files[0];
        const communityID = $("#changeCommPfpBtn").attr("data-comm-id");
        const uname = getActiveUname();
        if (!file || !communityID || !uname) return;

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

                $.post("/community/update-pfp", { uname: uname, communityID: communityID, pfp: compressedPfp }, function (data, status) {
                    if (status == "success" && data.success) {
                        showNotif("Community picture updated!", "success");
                        location.reload();
                    } else {
                        showNotif("Failed to update community picture.", "error");
                    }
                });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Delete Community Post
    $(document).on("click", ".delete-comm-post-btn", function () {
        const postID = $(this).closest(".post").attr("data-post-id");
        const uname = getActiveUname();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/community/post/delete/" + encodeURIComponent(postID) + "?uname=" + encodeURIComponent(uname), {}, function (data, status) {
                if (status == "success" && data.success) {
                    showNotif("Community post deleted successfully.", "success");
                    location.reload();
                } else {
                    showNotif("Failed to delete community post.", "error");
                }
            });
        });
    });

    // Delete Community
    $(document).on("click", ".delete-community-form button[type='submit']", function(event) {
        event.preventDefault();

        const form = $(this).closest("form");
        const communityID = form.find("input[name='communityID']").val();
        const uname = getActiveUname();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/community/delete?uname=" + encodeURIComponent(uname), { communityID: communityID }, function (data, status) {
                if (status == "success") {
                    showNotif("Community deleted successfully.", "success");
                    location.href = "/community?uname=" + encodeURIComponent(uname);
                } else {
                    showNotif("Failed to delete community.", "error");
                }
            });
        });
    });

    // Remove Community Member
    $(document).on("click", ".kick-member-form button[type='submit']", function(event) {
        event.preventDefault();

        const form = $(this).closest("form");
        const communityID = form.find("input[name='communityID']").val();
        const targetUname = form.find("input[name='targetUname']").val();
        const uname = getActiveUname();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post("/community/kick?uname=" + encodeURIComponent(uname), { communityID: communityID, targetUname: targetUname }, function (data, status) {
                if (status == "success") {
                    showNotif("Member removed successfully.", "success");
                    location.reload();
                } else {
                    showNotif("Failed to remove member.", "error");
                }
            });
        });
    });

    // dis when adding fren

    $(document).on("click", ".connect-btn", function () {
        const button = $(this);
        const targetUname = button.attr("data-uname");
        const urlParams = new URLSearchParams(window.location.search);
        const currentUname = window.location.pathname.startsWith("/profile/view")
            ? (urlParams.get("current") || (currentUser && currentUser.uname))
            : (urlParams.get("uname") || (currentUser && currentUser.uname));

        $.post(`/connect?uname=${encodeURIComponent(currentUname)}`, { targetUname: targetUname }, function (data, status) {
            if (status == "success" && data.success) {
                button.text("Following")
                    .removeClass("btn-primary connect-btn")
                    .addClass("btn-secondary")
                    .prop("disabled", true);
            } else {
                showNotif("Failed to send friend request.", "error");
            }
        });
    });


    $(document).on("click", ".accept-btn", function () {
    const button = $(this);

    if (button.prop("disabled")) return;

    const requesterUname = button.attr("data-uname");
    const urlParams = new URLSearchParams(window.location.search);

    const currentUname = window.location.pathname.startsWith("/profile/view")
        ? (urlParams.get("current") || (currentUser && currentUser.uname))
        : (urlParams.get("uname") || (currentUser && currentUser.uname));

    button.prop("disabled", true);

        $.post(`/accept-request?uname=${encodeURIComponent(currentUname)}`, { requesterUname: requesterUname }, function (data, status) {
            if (status == "success" && data.success) {
                location.reload();
            } else {
                button.prop("disabled", false);
                showNotif("Failed to accept friend request.", "error");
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
    
        $.post(`/messages/send?uname=${currentUname}`, { targetUname: targetUname, content: content }, function (data, status) {
            if (status == "success" && data.success) {
                location.reload();
            } else {
                showNotif("Failed to send message.", "error");
            }
        });
    });

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // LIKE / UNLIKE POST
    $(document).on('click', '.like-post-btn', function () {
        const $btn = $(this);
        const $post = $btn.closest('.post');
        const postID = $post.attr('data-post-id');
        const uname = getActiveUname();

        if (!uname) {
            showNotif('Please log in to like posts.', 'error');
            return;
        }

        $btn.prop('disabled', true);

        $.post('/posts/' + encodeURIComponent(postID) + '/like?uname=' + encodeURIComponent(uname), { uname: uname }, function (data, status) {
            if (status == 'success' && data.success) {
                $btn.toggleClass('liked', data.liked);
                $btn.find('.like-label').text(data.liked ? 'Liked' : 'Like');
                $btn.find('.like-count').text(data.likeCount);
            } else {
                showNotif(data.message || 'Failed to update like.', 'error');
            }
            $btn.prop('disabled', false);
        });
    });

    // TOGGLE COMMENTS
    $(document).on('click', '.toggle-comments-btn', function () {
        const $post = $(this).closest('.post');
        const $section = $post.find('.post-comments-section');
        $section.slideToggle(160, function () {
            if ($section.is(':visible')) {
                $section.find('.comment-input').trigger('focus');
            }
        });
    });

    // REPLY TO A COMMENT
    $(document).on('click', '.reply-comment-btn', function () {
        const replyToUname = $(this).attr('data-reply-to');
        const $form = $(this).closest('.post-comments-section').find('.comment-form');
        $form.attr('data-reply-to', replyToUname);
        $form.find('.replying-to-user').text('@' + replyToUname);
        $form.find('.replying-banner').show();
        $form.find('.comment-input').trigger('focus');
    });

    $(document).on('click', '.cancel-reply-btn', function () {
        const $form = $(this).closest('.comment-form');
        $form.removeAttr('data-reply-to');
        $form.find('.replying-banner').hide();
    });

    // SUBMIT NEW COMMENT
    $(document).on('submit', '.comment-form', function (e) {
        e.preventDefault();
        const $form = $(this);
        const $post = $form.closest('.post');
        const postID = $post.attr('data-post-id');
        const uname = getActiveUname();
        const $input = $form.find('.comment-input');
        const commentContent = $input.val().trim();
        const replyTo = $form.attr('data-reply-to') || '';

        if (!uname) {
            showNotif('Please log in to comment.', 'error');
            return;
        }
        if (!commentContent) return;

        const $submitBtn = $form.find('.comment-submit-btn');
        $submitBtn.prop('disabled', true);

        $.post(
            '/posts/' + encodeURIComponent(postID) + '/comments?uname=' + encodeURIComponent(uname),
            { commentContent: commentContent, replyTo: replyTo },
            function (data, status) {
                if (status == 'success' && data.success && data.comment) {
                    const c = data.comment;
                    const replyTagHtml = c.replyTo
                        ? `<span class="comment-reply-tag">↳ replying to @${escapeHtml(c.replyTo)}</span>`
                        : '';

                    const commentHtml = `
                        <div class="comment-item" data-comment-id="${escapeHtml(c.commentID)}">
                            <div class="comment-header">
                                <div class="comment-meta">
                                    <span class="comment-author">@${escapeHtml(c.uname)}</span>
                                    ${replyTagHtml}
                                    <span class="comment-time">• ${escapeHtml(c.formattedTime)}</span>
                                </div>
                            </div>
                            <p class="comment-body">${escapeHtml(c.commentContent)}</p>
                            <div class="comment-item-actions">
                                <button type="button" class="comment-mini-btn reply-comment-btn" data-reply-to="${escapeHtml(c.uname)}">Reply</button>
                                <button type="button" class="comment-mini-btn edit-comment-btn">Edit</button>
                                <button type="button" class="comment-mini-btn delete delete-comment-btn">Delete</button>
                            </div>
                        </div>
                    `;

                    $post.find('.comments-list').append(commentHtml);
                    $post.find('.comment-count').text(data.commentCount);
                    $input.val('');
                    $form.removeAttr('data-reply-to');
                    $form.find('.replying-banner').hide();
                } else {
                    showNotif(data.message || 'Failed to post comment.', 'error');
                }
                $submitBtn.prop('disabled', false);
            }
        );
    });

    // EDIT COMMENT
    $(document).on('click', '.edit-comment-btn', function () {
        const $item = $(this).closest('.comment-item');
        const commentID = $item.attr('data-comment-id');
        const $body = $item.find('.comment-body');
        const currentText = $body.text().trim();
        const uname = getActiveUname();

        if (!commentID) {
            showNotif("Comment ID is missing.", "error");
            return;
        }

        showEditModal(currentText, function(updatedText) {

            if (updatedText === null || updatedText === currentText) {
                return;
            }

            $.post(
                '/comments/' + encodeURIComponent(commentID) + '?uname=' + encodeURIComponent(uname),
                { commentContent: updatedText.trim() },
                function (data, status) {
                    if (status == 'success' && data.success && data.comment) {
                        $body.text(data.comment.commentContent);
                        showNotif("Comment edited successfully", "success");
                    } else {
                        showNotif(data.message || 'Failed to edit comment.', 'error');
                    }
                }
            );
        });
    });

    // DELETE COMMENT
    $(document).on('click', '.delete-comment-btn', function () {
        const $item = $(this).closest('.comment-item');
        const $post = $item.closest('.post');
        const commentID = $item.attr('data-comment-id');
        const uname = getActiveUname();

        showDeleteConfirm(function(confirmed) {
            if (!confirmed) return;

            $.post('/comments/delete/' + encodeURIComponent(commentID) + '?uname=' + encodeURIComponent(uname), {}, function (data, status) {
                if (status == 'success' && data.success) {
                    $item.remove();
                    $post.find('.comment-count').text(data.commentCount);
                } else {
                    showNotif(data.message || 'Failed to delete comment.', 'error');
                }
            });
        });
    });

    // SHARE / REPOST MODAL & SUBMISSION
    if ($('.share-post-btn').length > 0 && $('#rallyRepostModal').length === 0) {
        $('body').append(`
            <div id="rallyRepostModal" class="rally-share-modal">
                <div class="rally-share-modal-box">
                    <h3>Share Post to Your Feed &amp; Profile</h3>
                    <p>Add an optional comment to share this post with your followers.</p>
                    <textarea id="rallyShareCaptionInput" class="rally-share-textarea" placeholder="Say something about this post (optional)..."></textarea>
                    <div id="rallySharePreviewBox" class="rally-share-preview"></div>
                    <div class="rally-share-actions">
                        <button type="button" id="cancelRepostBtn" class="cancel-post-btn">Cancel</button>
                        <button type="button" id="confirmRepostBtn" class="save-post-btn">Share Now</button>
                    </div>
                </div>
            </div>
        `);
    }

    let activeSharePostID = null;
    let activeShareBtn = null;

    $(document).on('click', '.share-post-btn', function () {
        const uname = getActiveUname();
        if (!uname) {
            showNotif('Please log in to share posts.', 'error');
            return;
        }

        const $btn = $(this);
        const $post = $btn.closest('.post');
        activeSharePostID = $post.attr('data-post-id');
        activeShareBtn = $btn;

        const origAuthor = $btn.attr('data-author') || 'player';
        const origTitle = $btn.attr('data-title') || '';
        const origCaption = $btn.attr('data-caption') || '';

        $('#rallyShareCaptionInput').val('');
        $('#rallySharePreviewBox').html(
            `<strong>@${escapeHtml(origAuthor)}</strong>` +
            (origTitle ? `<div style="font-weight:700; color:#111827; margin-top:4px;">${escapeHtml(origTitle)}</div>` : '') +
            (origCaption ? `<div style="margin-top:4px;">${escapeHtml(origCaption.substring(0, 160))}${origCaption.length > 160 ? '...' : ''}</div>` : '')
        );

        $('#rallyRepostModal').css('display', 'flex');
        $('#rallyShareCaptionInput').trigger('focus');
    });

    $(document).on('click', '#cancelRepostBtn', function () {
        $('#rallyRepostModal').hide();
        activeSharePostID = null;
        activeShareBtn = null;
    });

    $(document).on('click', '#rallyRepostModal', function (e) {
        if (e.target === this) {
            $(this).hide();
            activeSharePostID = null;
            activeShareBtn = null;
        }
    });

    $(document).on('click', '#confirmRepostBtn', function () {
        const uname = getActiveUname();
        if (!uname || !activeSharePostID) return;

        const $confirmBtn = $(this);
        const shareCaption = $('#rallyShareCaptionInput').val().trim();
        $confirmBtn.prop('disabled', true).text('Sharing...');

        $.post(
            '/posts/' + encodeURIComponent(activeSharePostID) + '/share?uname=' + encodeURIComponent(uname),
            { shareCaption: shareCaption },
            function (data, status) {
                if (status == 'success' && data.success) {
                    if (activeShareBtn) {
                        activeShareBtn.find('.share-count').text(data.sharesCount);
                    }
                    $('#rallyRepostModal').hide();
                    showNotif('Shared to your Profile and Home Feed!', 'success');
                    const path = window.location.pathname;
                    if (path === '/index' || path === '/success' || path === '/profile') {
                        location.reload();
                    }
                } else {
                    showNotif(data.message || 'Failed to share post.', 'error');
                }
                $confirmBtn.prop('disabled', false).text('Share Now');
            }
        );
    });

    $(".settings-popup").on("click", "#apply-coach", function (event) {
        event.preventDefault();
        const $btn = $(this);
        const uname = getActiveUname();

        if (!uname) {
            showNotif("Unable to identify logged-in user.", "error");
            return;
        }

        $.post("/settings/apply-coach", { uname: uname }, function (data, status) {
            if (status == "success" && data.success) {
                if (currentUser) {
                    currentUser.accountType = data.accountType || "coach";
                    localStorage.setItem("rallyUser", JSON.stringify(currentUser));
                }
                $btn.text("Coach Active");
                showNotif("Your account is now a coach account!", "success");
            } else {
                showNotif(data.message || "Failed to update account type.", "error");
                $btn.prop("disabled", false).text("Apply Coach");
            }
        });
    });

});